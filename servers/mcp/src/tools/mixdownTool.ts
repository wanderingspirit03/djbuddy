/**
 * Mixdown Tool
 * MCP tool for exporting final compositions by mixing multiple tracks
 */

import { cacheService } from '../services/cacheService';
import { logger, logAudit } from '../utils/logger';
import {
  MixdownParams,
  MixdownResponse,
  mixdownSchema,
  AUDIO_FORMATS
} from '../shared';
import { throwValidationError, throwNotFound, throwGenerationFailed } from '../middleware/errorHandler';

/**
 * Mixdown Tool Handler
 */
export class MixdownTool {
  async execute(
    params: MixdownParams,
    requestId: string
  ): Promise<MixdownResponse> {
    // Validate parameters
    const validation = mixdownSchema.safeParse(params);
    if (!validation.success) {
      throwValidationError('Invalid mixdown parameters', {
        errors: validation.error.errors
      });
    }

    const validatedParams = validation.data;

    logger.info('Starting mixdown', {
      requestId,
      trackId: validatedParams.trackId,
      stems: validatedParams.stems,
      format: validatedParams.format
    });

    try {
      // Retrieve primary track data from cache
      const primaryTrack = cacheService.getGenerationResult(validatedParams.trackId);
      if (!primaryTrack) {
        throwNotFound(`Primary track not found: ${validatedParams.trackId}`);
      }

      // Retrieve stem data if provided
      const stemTracks = [];
      if (validatedParams.stems && validatedParams.stems.length > 0) {
        for (const stemId of validatedParams.stems) {
          const stem = cacheService.getGenerationResult(stemId);
          if (!stem) {
            logger.warn('Stem not found, skipping', { requestId, stemId });
            continue;
          }
          stemTracks.push(stem);
        }
      }

      // Process the mixdown
      const mixdownResult = await this.processMixdown(
        primaryTrack,
        stemTracks,
        validatedParams,
        requestId
      );

      const response: MixdownResponse = {
        success: true,
        downloadUrl: mixdownResult.downloadUrl,
        format: validatedParams.format || AUDIO_FORMATS.WAV,
        duration: mixdownResult.duration,
        meta: {
          stems: validatedParams.stems || [],
          trackId: validatedParams.trackId
        },
        timestamp: new Date().toISOString()
      };

      // Cache the mixdown result
      const mixdownId = `mixdown_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
      cacheService.setGenerationResult(mixdownId, {
        ...response,
        primaryTrack,
        stemTracks,
        mixdownId
      });

      logAudit('mixdown_completed', {
        requestId,
        mixdownId,
        trackId: validatedParams.trackId,
        stemCount: stemTracks.length,
        format: validatedParams.format,
        duration: mixdownResult.duration
      });

      return response;

    } catch (error) {
      logger.error('Mixdown failed', {
        requestId,
        error: error instanceof Error ? error.message : 'Unknown error',
        params: validatedParams
      });

      if (error instanceof Error && error.name === 'AppError') {
        throw error;
      }

      throwGenerationFailed(
        'Mixdown failed due to an unexpected error',
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  private async processMixdown(
    primaryTrack: any,
    stemTracks: any[],
    params: MixdownParams,
    requestId: string
  ): Promise<{ downloadUrl: string; duration: number }> {
    logger.info('Processing mixdown', {
      requestId,
      primaryTrackUrl: primaryTrack.streamUrl,
      stemCount: stemTracks.length,
      format: params.format
    });

    // In a full implementation, this would involve:
    // 1. Download all audio files
    // 2. Align them temporally
    // 3. Mix them together with proper levels
    // 4. Apply final mastering
    // 5. Export in the requested format
    // 6. Upload to a CDN and return signed URL

    // For simulation purposes, we'll create a mock mixdown URL
    const format = params.format || AUDIO_FORMATS.WAV;
    const timestamp = Date.now();
    const mixdownUrl = `https://cdn.djbuddy.com/mixdowns/${timestamp}/mixdown.${format}`;

    // Calculate total duration (use longest track)
    const primaryDuration = primaryTrack.meta?.duration || 0;
    const stemDurations = stemTracks.map(stem => stem.meta?.duration || 0);
    const totalDuration = Math.max(primaryDuration, ...stemDurations);

    // Log the mixdown process
    logger.info('Mixdown processing complete', {
      requestId,
      downloadUrl: mixdownUrl,
      duration: totalDuration,
      tracksProcessed: 1 + stemTracks.length
    });

    return {
      downloadUrl: mixdownUrl,
      duration: totalDuration
    };
  }

  /**
   * Get mixdown history for a track
   */
  async getMixdownHistory(trackId: string): Promise<any[]> {
    // In a full implementation, this would query a database
    // For now, we'll simulate with cache lookups
    const history = [];
    const track = cacheService.getGenerationResult(trackId);

    if (track?.meta?.mixdownHistory) {
      history.push(...track.meta.mixdownHistory);
    }

    return history;
  }

  /**
   * Cancel an ongoing mixdown (if supported)
   */
  async cancelMixdown(mixdownId: string, requestId: string): Promise<boolean> {
    logger.info('Cancelling mixdown', { requestId, mixdownId });

    // Remove from cache
    const cancelled = cacheService.del(mixdownId) > 0;

    logAudit('mixdown_cancelled', {
      requestId,
      mixdownId,
      success: cancelled
    });

    return cancelled;
  }
}

// Export singleton instance
export const mixdownTool = new MixdownTool();