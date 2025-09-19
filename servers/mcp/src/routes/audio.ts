/**
 * Audio Routes
 * Handles serving stored audio files
 */

import { Router, Request, Response } from 'express';
import { audioStorageService } from '../services/audioStorageService';
import { logger } from '../utils/logger';
import { createReadStream, existsSync } from 'fs';
import { extname } from 'path';

const router = Router();

/**
 * Serve stored audio file
 * GET /api/audio/:audioId
 */
router.get('/:audioId', async (req: Request, res: Response) => {
  const requestId = req.headers['x-request-id'] as string || 'unknown';
  const { audioId } = req.params;

  try {
    logger.info('Audio file requested', {
      requestId,
      audioId,
      userAgent: req.headers['user-agent'],
      ip: req.ip
    });

    // Get stored audio info
    const storedAudio = audioStorageService.getAudio(audioId);

    if (!storedAudio) {
      logger.warn('Audio file not found or expired', {
        requestId,
        audioId
      });

      return res.status(404).json({
        success: false,
        error: {
          code: 'AUDIO_NOT_FOUND',
          message: 'Audio file not found or has expired'
        }
      });
    }

    // Check if file exists on disk
    if (!existsSync(storedAudio.filePath)) {
      logger.error('Audio file missing from disk', {
        requestId,
        audioId,
        filePath: storedAudio.filePath
      });

      // Clean up the record
      audioStorageService.removeAudio(audioId);

      return res.status(404).json({
        success: false,
        error: {
          code: 'AUDIO_FILE_MISSING',
          message: 'Audio file not found on disk'
        }
      });
    }

    // Determine content type
    const ext = extname(storedAudio.filePath).toLowerCase();
    let contentType = 'audio/mpeg'; // Default to MP3

    switch (ext) {
      case '.mp3':
        contentType = 'audio/mpeg';
        break;
      case '.wav':
        contentType = 'audio/wav';
        break;
      case '.ogg':
        contentType = 'audio/ogg';
        break;
      case '.m4a':
        contentType = 'audio/mp4';
        break;
    }

    // Set response headers
    res.setHeader('Content-Type', contentType);
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=3600'); // Cache for 1 hour
    res.setHeader('Access-Control-Allow-Origin', '*'); // Allow cross-origin access for audio
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');

    // Add metadata headers
    res.setHeader('X-Audio-Type', storedAudio.metadata.type);
    res.setHeader('X-Generation-ID', storedAudio.metadata.generationId);
    if (storedAudio.metadata.duration) {
      res.setHeader('X-Audio-Duration', storedAudio.metadata.duration.toString());
    }

    // Handle range requests for audio streaming
    const range = req.headers.range;
    if (range) {
      const stat = require('fs').statSync(storedAudio.filePath);
      const fileSize = stat.size;

      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunksize = (end - start) + 1;

      res.status(206); // Partial Content
      res.setHeader('Content-Range', `bytes ${start}-${end}/${fileSize}`);
      res.setHeader('Content-Length', chunksize);

      const stream = createReadStream(storedAudio.filePath, { start, end });
      stream.pipe(res);
    } else {
      // Send entire file
      const stream = createReadStream(storedAudio.filePath);
      stream.pipe(res);
    }

    // Log successful audio serve
    logger.info('Audio file served successfully', {
      requestId,
      audioId,
      filePath: storedAudio.filePath,
      type: storedAudio.metadata.type,
      hasRange: !!range
    });

  } catch (error) {
    logger.error('Error serving audio file', {
      requestId,
      audioId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });

    res.status(500).json({
      success: false,
      error: {
        code: 'AUDIO_SERVE_ERROR',
        message: 'Failed to serve audio file'
      }
    });
  }
});

/**
 * Get audio file metadata
 * GET /api/audio/:audioId/metadata
 */
router.get('/:audioId/metadata', async (req: Request, res: Response) => {
  const requestId = req.headers['x-request-id'] as string || 'unknown';
  const { audioId } = req.params;

  try {
    const storedAudio = audioStorageService.getAudio(audioId);

    if (!storedAudio) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'AUDIO_NOT_FOUND',
          message: 'Audio file not found or has expired'
        }
      });
    }

    // Get file stats
    const stat = require('fs').statSync(storedAudio.filePath);

    res.json({
      success: true,
      data: {
        id: storedAudio.id,
        url: storedAudio.url,
        metadata: storedAudio.metadata,
        expiresAt: storedAudio.expiresAt,
        fileInfo: {
          size: stat.size,
          created: stat.birthtime,
          modified: stat.mtime
        }
      }
    });

    logger.info('Audio metadata retrieved', {
      requestId,
      audioId,
      type: storedAudio.metadata.type
    });

  } catch (error) {
    logger.error('Error retrieving audio metadata', {
      requestId,
      audioId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });

    res.status(500).json({
      success: false,
      error: {
        code: 'METADATA_ERROR',
        message: 'Failed to retrieve audio metadata'
      }
    });
  }
});

/**
 * Get audio storage statistics
 * GET /api/audio/stats
 */
router.get('/stats', async (req: Request, res: Response) => {
  const requestId = req.headers['x-request-id'] as string || 'unknown';

  try {
    const stats = audioStorageService.getStats();

    res.json({
      success: true,
      data: stats
    });

    logger.info('Audio storage stats retrieved', {
      requestId,
      stats
    });

  } catch (error) {
    logger.error('Error retrieving audio stats', {
      requestId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });

    res.status(500).json({
      success: false,
      error: {
        code: 'STATS_ERROR',
        message: 'Failed to retrieve audio statistics'
      }
    });
  }
});

export { router as audioRoutes };