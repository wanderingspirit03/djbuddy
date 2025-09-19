import { Router } from 'express';
import { asyncHandler } from '../middleware/error-handler';

const router = Router();

/**
 * GET /api/health
 * Health check endpoint
 */
router.get('/', asyncHandler(async (req, res) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    services: {
      elevenlabs: {
        configured: !!process.env.ELEVENLABS_API_KEY,
        agentId: !!process.env.CONVERSATION_AGENT_ID,
      },
    },
    version: '1.0.0',
  };

  res.json({
    success: true,
    data: health,
    metadata: {
      requestId: (req as any).requestId,
      timestamp: Date.now(),
    },
  });
}));

/**
 * GET /api/health/ready
 * Kubernetes readiness probe
 */
router.get('/ready', asyncHandler(async (req, res) => {
  // Check if all required services are available
  const checks = {
    elevenlabs: !!process.env.ELEVENLABS_API_KEY && !!process.env.CONVERSATION_AGENT_ID,
  };

  const isReady = Object.values(checks).every(Boolean);

  const response = {
    status: isReady ? 'ready' : 'not-ready',
    checks,
    timestamp: new Date().toISOString(),
  };

  res.status(isReady ? 200 : 503).json({
    success: isReady,
    data: response,
    metadata: {
      requestId: (req as any).requestId,
      timestamp: Date.now(),
    },
  });
}));

/**
 * GET /api/health/live
 * Kubernetes liveness probe
 */
router.get('/live', asyncHandler(async (req, res) => {
  // Basic liveness check - service is running
  res.json({
    status: 'alive',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
}));

export { router as healthRoutes };