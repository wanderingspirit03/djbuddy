import { Router } from 'express';
import { ConversationService } from '../services/conversation-service';
import { asyncHandler, createApiError } from '../middleware/error-handler';
import {
  ManageSessionParamsSchema,
  McpErrorCode,
} from '../shared';
import { validateData } from '../shared/utils/validation';
import { winstonLogger } from '../middleware/logger';

const router = Router();
const conversationService = new ConversationService();

/**
 * POST /api/conversation/token
 * Generate a conversation token for WebRTC session
 */
router.post('/token', asyncHandler(async (req, res) => {
  const { participantName } = req.body;

  if (participantName && typeof participantName !== 'string') {
    throw createApiError(
      'participantName must be a string',
      400,
      McpErrorCode.INVALID_PARAMS
    );
  }

  const token = await conversationService.generateConversationToken(participantName);

  res.json({
    success: true,
    data: token,
    metadata: {
      requestId: (req as any).requestId,
      timestamp: Date.now(),
    },
  });
}));

/**
 * POST /api/conversation/session
 * Manage conversation sessions (start, end, status, refresh)
 */
router.post('/session', asyncHandler(async (req, res) => {
  const params = validateData(ManageSessionParamsSchema, req.body);

  const response = await conversationService.manageSession(params);

  res.json({
    success: true,
    data: response,
    metadata: {
      requestId: (req as any).requestId,
      timestamp: Date.now(),
    },
  });
}));

/**
 * GET /api/conversation/status
 * Check conversation status and agent capabilities
 */
router.get('/status', asyncHandler(async (req, res) => {
  const capabilities = conversationService.getAgentCapabilities();

  res.json({
    success: true,
    data: {
      status: 'available',
      ...capabilities,
    },
    metadata: {
      requestId: (req as any).requestId,
      timestamp: Date.now(),
    },
  });
}));

/**
 * POST /api/conversation/validate-token
 * Validate a conversation token
 */
router.post('/validate-token', asyncHandler(async (req, res) => {
  const { token } = req.body;

  if (!token || typeof token !== 'string') {
    throw createApiError(
      'Token is required and must be a string',
      400,
      McpErrorCode.INVALID_PARAMS
    );
  }

  const isValid = conversationService.validateToken(token);

  res.json({
    success: true,
    data: {
      valid: isValid,
      token: isValid ? token : undefined,
    },
    metadata: {
      requestId: (req as any).requestId,
      timestamp: Date.now(),
    },
  });
}));

/**
 * GET /api/conversation/agent-info
 * Get agent information and capabilities
 */
router.get('/agent-info', asyncHandler(async (req, res) => {
  const agentInfo = conversationService.getAgentCapabilities();

  res.json({
    success: true,
    data: agentInfo,
    metadata: {
      requestId: (req as any).requestId,
      timestamp: Date.now(),
    },
  });
}));

export { router as conversationRoutes };