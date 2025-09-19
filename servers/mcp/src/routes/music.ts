import { Router } from 'express';
import { asyncHandler, createApiError } from '../middleware/error-handler';
import { winstonLogger } from '../middleware/logger';
import { APIResponse } from '../shared';

// Import tool implementations
import { composeMusicTool } from '../tools/composeMusicTool';
import { generateSfxTool } from '../tools/generateSfxTool';
import { editMusicSectionTool } from '../tools/editMusicSectionTool';
import { mixdownTool } from '../tools/mixdownTool';

const router = Router();

/**
 * GET /api/music/status
 * Get service status
 */
router.get('/status', asyncHandler(async (req, res) => {
  const response: APIResponse = {
    success: true,
    data: {
      status: 'operational',
      message: 'Music generation service is operational',
      services: {
        elevenLabs: 'connected',
        audioStorage: 'available',
        tools: 'loaded'
      }
    },
    timestamp: new Date().toISOString(),
    requestId: (req as any).requestId
  };

  res.json(response);
}));

/**
 * POST /api/music/compose
 * Generate new music tracks
 */
router.post('/compose', asyncHandler(async (req, res) => {
  const params = req.body;
  const requestId = (req as any).requestId;

  winstonLogger.info('Music composition request', {
    requestId,
    paramsKeys: Object.keys(params)
  });

  try {
    const result = await composeMusicTool.execute(params, requestId);

    const response: APIResponse = {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
      requestId
    };

    res.json(response);
  } catch (error) {
    winstonLogger.error('Music composition failed', {
      requestId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}));

/**
 * POST /api/music/sfx
 * Generate sound effects
 */
router.post('/sfx', asyncHandler(async (req, res) => {
  const params = req.body;
  const requestId = (req as any).requestId;

  winstonLogger.info('SFX generation request', {
    requestId,
    paramsKeys: Object.keys(params)
  });

  try {
    const result = await generateSfxTool.execute(params, requestId);

    const response: APIResponse = {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
      requestId
    };

    res.json(response);
  } catch (error) {
    winstonLogger.error('SFX generation failed', {
      requestId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}));

/**
 * POST /api/music/edit
 * Edit specific sections of existing tracks
 */
router.post('/edit', asyncHandler(async (req, res) => {
  const params = req.body;
  const requestId = (req as any).requestId;

  winstonLogger.info('Music edit request', {
    requestId,
    trackId: params.trackId,
    action: params.action
  });

  try {
    const result = await editMusicSectionTool.execute(params, requestId);

    const response: APIResponse = {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
      requestId
    };

    res.json(response);
  } catch (error) {
    winstonLogger.error('Music edit failed', {
      requestId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}));

/**
 * POST /api/music/mixdown
 * Export final compositions
 */
router.post('/mixdown', asyncHandler(async (req, res) => {
  const params = req.body;
  const requestId = (req as any).requestId;

  winstonLogger.info('Mixdown request', {
    requestId,
    trackId: params.trackId,
    format: params.format
  });

  try {
    const result = await mixdownTool.execute(params, requestId);

    const response: APIResponse = {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
      requestId
    };

    res.json(response);
  } catch (error) {
    winstonLogger.error('Mixdown failed', {
      requestId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}));

export { router as musicRoutes };