import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';
import {
  ConversationToken,
  ManageSessionParams,
  ManageSessionResponse,
  McpErrorCode,
  ConversationStatus,
} from '../shared';
import { createApiError } from '../middleware/error-handler';
import { winstonLogger } from '../middleware/logger';

export class ConversationService {
  private client: ElevenLabsClient;
  private agentId: string;

  constructor() {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    const agentId = process.env.CONVERSATION_AGENT_ID;

    if (!apiKey) {
      throw new Error('ELEVENLABS_API_KEY is required');
    }

    if (!agentId) {
      throw new Error('CONVERSATION_AGENT_ID is required');
    }

    this.client = new ElevenLabsClient({
      apiKey,
    });
    this.agentId = agentId;

    winstonLogger.info('ConversationService initialized', {
      agentId: this.agentId,
      hasApiKey: !!apiKey,
    });
  }

  /**
   * Generate a conversation token for WebRTC session
   */
  async generateConversationToken(
    participantName?: string
  ): Promise<ConversationToken> {
    try {
      winstonLogger.info('Generating conversation token', {
        agentId: this.agentId,
        participantName,
      });

      const response = await this.client.conversationalAi.conversations.getWebrtcToken({
        agentId: this.agentId,
        participantName: participantName,
      });

      const token: ConversationToken = {
        token: response.token,
        agentId: this.agentId,
        participantName,
        expiresAt: Date.now() + (15 * 60 * 1000), // 15 minutes from now
      };

      winstonLogger.info('Conversation token generated successfully', {
        agentId: this.agentId,
        participantName,
        tokenLength: response.token.length,
        expiresAt: token.expiresAt,
      });

      return token;
    } catch (error) {
      winstonLogger.error('Failed to generate conversation token', {
        agentId: this.agentId,
        participantName,
        error: error instanceof Error ? error.message : String(error),
      });

      if (error instanceof Error && error.message.includes('401')) {
        throw createApiError(
          'Invalid API key or insufficient permissions',
          401,
          McpErrorCode.AUTHENTICATION_FAILED
        );
      }

      if (error instanceof Error && error.message.includes('429')) {
        throw createApiError(
          'Rate limit exceeded',
          429,
          McpErrorCode.RATE_LIMIT_EXCEEDED
        );
      }

      throw createApiError(
        'Failed to generate conversation token',
        500,
        McpErrorCode.CONVERSATION_ERROR,
        error
      );
    }
  }

  /**
   * Manage conversation sessions
   */
  async manageSession(params: ManageSessionParams): Promise<ManageSessionResponse> {
    try {
      winstonLogger.info('Managing conversation session', {
        action: params.action,
        agentId: params.agentId || this.agentId,
        participantName: params.participantName,
      });

      switch (params.action) {
        case 'start':
          const token = await this.generateConversationToken(params.participantName);
          return {
            conversationId: `conv-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            token: token.token,
            status: 'connecting',
            agentInfo: {
              agentId: this.agentId,
              name: 'DJ Buddy Teaching Assistant',
              capabilities: [
                'music_generation',
                'voice_guidance',
                'beginner_teaching',
                'step_by_step_instruction',
              ],
            },
            deviceInfo: {
              supportedFormats: ['mp3', 'wav', 'pcm'],
              webRTCSupported: true,
              microphonePermission: false, // Will be checked on client side
            },
          };

        case 'refresh':
          const refreshToken = await this.generateConversationToken(params.participantName);
          return {
            token: refreshToken.token,
            status: 'active',
          };

        case 'status':
          return {
            status: 'active',
            agentInfo: {
              agentId: this.agentId,
              name: 'DJ Buddy Teaching Assistant',
              capabilities: [
                'music_generation',
                'voice_guidance',
                'beginner_teaching',
                'step_by_step_instruction',
              ],
            },
          };

        case 'end':
          return {
            status: 'ended',
          };

        default:
          throw createApiError(
            `Unknown session action: ${params.action}`,
            400,
            McpErrorCode.INVALID_PARAMS
          );
      }
    } catch (error) {
      winstonLogger.error('Failed to manage conversation session', {
        action: params.action,
        error: error instanceof Error ? error.message : String(error),
      });

      if (error instanceof Error && (error as any).statusCode) {
        throw error;
      }

      throw createApiError(
        'Failed to manage conversation session',
        500,
        McpErrorCode.CONVERSATION_ERROR,
        error
      );
    }
  }

  /**
   * Validate conversation token
   */
  validateToken(token: string): boolean {
    // Basic token validation - in production, you might want more sophisticated validation
    return typeof token === 'string' && token.length > 10;
  }

  /**
   * Get agent capabilities
   */
  getAgentCapabilities() {
    return {
      agentId: this.agentId,
      capabilities: [
        'music_generation',
        'voice_guidance',
        'beginner_teaching',
        'step_by_step_instruction',
        'bar_synchronized_speech',
        'educational_tooltips',
      ],
      supportedLanguages: ['en'],
      features: {
        webRTC: true,
        webSocket: true,
        bargeInPrevention: true,
        speechQueue: true,
        teachingMode: true,
      },
    };
  }
}