/**
 * Manage Session Tool
 * MCP tool for handling conversation lifecycle and session management
 */

import { elevenLabsClient } from '../services/elevenLabsClient';
import { cacheService } from '../services/cacheService';
import { logger, logAudit } from '../utils/logger';
import {
  ManageSessionParams,
  ManageSessionResponse,
  manageSessionSchema,
  SESSION_STATES
} from '../shared';
import { throwValidationError, throwGenerationFailed } from '../middleware/errorHandler';

/**
 * Manage Session Tool Handler
 */
export class ManageSessionTool {
  async execute(
    params: ManageSessionParams,
    requestId: string
  ): Promise<ManageSessionResponse> {
    // Validate parameters
    const validation = manageSessionSchema.safeParse(params);
    if (!validation.success) {
      throwValidationError('Invalid manage session parameters', {
        errors: validation.error.errors
      });
    }

    const validatedParams = validation.data;

    logger.info('Managing session', {
      requestId,
      action: validatedParams.action,
      agentId: validatedParams.agentId,
      participantName: validatedParams.participantName
    });

    try {
      switch (validatedParams.action) {
        case 'start':
          return await this.startSession(validatedParams, requestId);

        case 'end':
          return await this.endSession(validatedParams, requestId);

        case 'status':
          return await this.getSessionStatus(validatedParams, requestId);

        default:
          throwValidationError(`Unsupported session action: ${validatedParams.action}`);
      }
    } catch (error) {
      logger.error('Session management failed', {
        requestId,
        error: error instanceof Error ? error.message : 'Unknown error',
        params: validatedParams
      });

      if (error instanceof Error && error.name === 'AppError') {
        throw error;
      }

      throwGenerationFailed(
        'Session management failed due to an unexpected error',
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  private async startSession(
    params: ManageSessionParams,
    requestId: string
  ): Promise<ManageSessionResponse> {
    if (!params.agentId) {
      throwValidationError('agentId is required for starting a session');
    }

    logger.info('Starting conversation session', {
      requestId,
      agentId: params.agentId,
      participantName: params.participantName
    });

    // Generate conversation token
    const tokenRequest = {
      agent_id: params.agentId,
      ...(params.participantName && { participant_name: params.participantName })
    };

    const tokenResult = await elevenLabsClient.generateConversationToken(
      tokenRequest,
      requestId
    );

    if (!tokenResult.success || !tokenResult.data) {
      throwGenerationFailed(
        tokenResult.error?.message || 'Failed to generate conversation token'
      );
    }

    // Generate session data
    const conversationId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
    const sessionData = {
      conversationId,
      agentId: params.agentId,
      participantName: params.participantName,
      status: SESSION_STATES.ACTIVE,
      createdAt: new Date().toISOString(),
      lastActivity: new Date().toISOString(),
      token: tokenResult.data.token,
      expiresAt: tokenResult.data.expires_at
    };

    // Store session data in cache
    cacheService.setSessionData(conversationId, sessionData, 7200); // 2 hours

    logAudit('session_started', {
      requestId,
      conversationId,
      agentId: params.agentId,
      participantName: params.participantName,
      expiresAt: tokenResult.data.expires_at
    });

    const response: ManageSessionResponse = {
      success: true,
      conversationId,
      token: tokenResult.data.token,
      status: SESSION_STATES.ACTIVE,
      meta: {
        agentId: params.agentId,
        participantName: params.participantName,
        sessionDuration: 0
      },
      timestamp: new Date().toISOString()
    };

    return response;
  }

  private async endSession(
    params: ManageSessionParams,
    requestId: string
  ): Promise<ManageSessionResponse> {
    logger.info('Ending conversation session', { requestId });

    // If no specific conversation ID provided, end all sessions for this request
    // In a real implementation, we'd need better session identification
    const activeSessions = this.getActiveSessions();

    let endedCount = 0;
    for (const sessionId of activeSessions) {
      const sessionData = cacheService.getSessionData(sessionId);
      if (sessionData) {
        // Update session status
        sessionData.status = SESSION_STATES.ENDED;
        sessionData.endedAt = new Date().toISOString();

        const sessionDuration = Date.now() - new Date(sessionData.createdAt).getTime();
        sessionData.sessionDuration = Math.floor(sessionDuration / 1000);

        // Store updated session and remove from active cache
        cacheService.setSessionData(sessionId, sessionData, 300); // Keep for 5 minutes for status checks
        endedCount++;

        logAudit('session_ended', {
          requestId,
          conversationId: sessionId,
          sessionDuration: sessionData.sessionDuration
        });
      }
    }

    const response: ManageSessionResponse = {
      success: true,
      status: SESSION_STATES.ENDED,
      meta: {
        endedSessions: endedCount
      },
      timestamp: new Date().toISOString()
    };

    return response;
  }

  private async getSessionStatus(
    params: ManageSessionParams,
    requestId: string
  ): Promise<ManageSessionResponse> {
    logger.info('Getting session status', { requestId });

    const activeSessionCount = this.getActiveSessions().length;
    const totalSessions = this.getTotalSessionCount();

    const response: ManageSessionResponse = {
      success: true,
      status: activeSessionCount > 0 ? SESSION_STATES.ACTIVE : SESSION_STATES.ENDED,
      meta: {
        activeSessions: activeSessionCount,
        totalSessions
      },
      timestamp: new Date().toISOString()
    };

    return response;
  }

  /**
   * Get list of active session IDs
   */
  private getActiveSessions(): string[] {
    // In a real implementation, this would query a database
    // For simulation, we'll return mock session IDs
    const cacheStats = cacheService.getStats();

    // Estimate active sessions based on cache keys
    // This is a simplified approach for the simulation
    const estimatedActiveSessions = Math.floor(cacheStats.keys / 10); // Rough estimate

    return Array.from({ length: estimatedActiveSessions }, (_, i) =>
      `session_${Date.now() - i * 1000}_${Math.random().toString(36).substring(2, 8)}`
    );
  }

  /**
   * Get total session count
   */
  private getTotalSessionCount(): number {
    // In a real implementation, this would be stored in a database
    const cacheStats = cacheService.getStats();
    return Math.floor(cacheStats.keys / 5); // Rough estimate
  }

  /**
   * Refresh session token
   */
  async refreshSessionToken(
    conversationId: string,
    requestId: string
  ): Promise<{ token: string; expiresAt: string } | null> {
    const sessionData = cacheService.getSessionData(conversationId);
    if (!sessionData || sessionData.status !== SESSION_STATES.ACTIVE) {
      return null;
    }

    logger.info('Refreshing session token', { requestId, conversationId });

    // Generate new token
    const tokenRequest = {
      agent_id: sessionData.agentId,
      ...(sessionData.participantName && { participant_name: sessionData.participantName })
    };

    const tokenResult = await elevenLabsClient.generateConversationToken(
      tokenRequest,
      requestId
    );

    if (!tokenResult.success || !tokenResult.data) {
      return null;
    }

    // Update session data
    sessionData.token = tokenResult.data.token;
    sessionData.expiresAt = tokenResult.data.expires_at;
    sessionData.lastActivity = new Date().toISOString();

    cacheService.setSessionData(conversationId, sessionData, 7200);

    logAudit('session_token_refreshed', {
      requestId,
      conversationId,
      expiresAt: tokenResult.data.expires_at
    });

    return {
      token: tokenResult.data.token,
      expiresAt: tokenResult.data.expires_at
    };
  }
}

// Export singleton instance
export const manageSessionTool = new ManageSessionTool();