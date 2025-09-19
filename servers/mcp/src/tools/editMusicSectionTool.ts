/**
 * Edit Music Section Tool
 * MCP tool for modifying specific sections of existing music tracks
 */

import { cacheService } from '../services/cacheService';
import { logger, logAudit } from '../utils/logger';
import {
  EditMusicSectionParams,
  EditMusicSectionResponse,
  EditMusicSectionParamsSchema
} from '../shared';
import { throwValidationError, throwNotFound, throwGenerationFailed } from '../middleware/errorHandler';

/**
 * Edit Music Section Tool Handler
 */
export class EditMusicSectionTool {
  async execute(
    params: EditMusicSectionParams,
    requestId: string
  ): Promise<EditMusicSectionResponse> {
    // Validate parameters
    const validation = EditMusicSectionParamsSchema.safeParse(params);
    if (!validation.success) {
      throwValidationError('Invalid edit music section parameters', {
        errors: validation.error.errors
      });
    }

    const validatedParams = validation.data;

    logger.info('Editing music section', {
      requestId,
      trackId: validatedParams.trackId,
      bars: validatedParams.bars,
      action: validatedParams.action,
      instrument: validatedParams.instrument
    });

    try {
      // Retrieve original track data from cache
      const originalTrack = cacheService.getGenerationResult(validatedParams.trackId);
      if (!originalTrack) {
        throwNotFound(`Track not found: ${validatedParams.trackId}`);
      }

      // Validate bar range
      const maxBars = originalTrack.meta?.bars || 8;
      if (validatedParams.bars.from > maxBars || validatedParams.bars.to > maxBars) {
        throwValidationError('Bar range exceeds track length', {
          requestedRange: validatedParams.bars,
          trackBars: maxBars
        });
      }

      if (validatedParams.bars.from >= validatedParams.bars.to) {
        throwValidationError('Invalid bar range: end bar must be greater than start bar');
      }

      // Process the edit action
      const editResult = await this.processEditAction(
        originalTrack,
        validatedParams,
        requestId
      );

      // Generate new section ID
      const sectionId = `section_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;

      const response: EditMusicSectionResponse = {
        sectionUrl: editResult.sectionUrl,
        trackId: editResult.newTrackId,
        appliedChanges: [validatedParams.action],
        expiresAt: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
      };

      // Cache the edit result
      cacheService.setGenerationResult(editResult.newTrackId, {
        ...originalTrack,
        trackId: editResult.newTrackId,
        streamUrl: editResult.sectionUrl,
        meta: {
          ...originalTrack.meta,
          editHistory: [
            ...(originalTrack.meta?.editHistory || []),
            {
              sectionId,
              action: validatedParams.action,
              bars: validatedParams.bars,
              timestamp: new Date().toISOString()
            }
          ]
        }
      });

      logAudit('music_section_edited', {
        requestId,
        originalTrackId: validatedParams.trackId,
        newTrackId: editResult.newTrackId,
        sectionId,
        action: validatedParams.action,
        bars: validatedParams.bars
      });

      return response;

    } catch (error) {
      logger.error('Music section edit failed', {
        requestId,
        error: error instanceof Error ? error.message : 'Unknown error',
        params: validatedParams
      });

      if (error instanceof Error && error.name === 'AppError') {
        throw error;
      }

      return throwGenerationFailed(
        'Music section edit failed due to an unexpected error',
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  private async processEditAction(
    originalTrack: any,
    params: EditMusicSectionParams,
    requestId: string
  ): Promise<{ sectionUrl: string; newTrackId: string; duration: number }> {
    // For now, simulate the edit by creating a modified version
    // In a full implementation, this would involve audio processing

    const newTrackId = `track_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;

    logger.info('Processing edit action', {
      requestId,
      action: params.action,
      originalUrl: originalTrack.streamUrl
    });

    switch (params.action) {
      case 'replace':
        return await this.replaceSection(originalTrack, params, newTrackId, requestId);

      case 'add_layer':
        return await this.addLayer(originalTrack, params, newTrackId, requestId);

      case 'remove_instrument':
        return await this.removeInstrument(originalTrack, params, newTrackId, requestId);

      case 'modify_intensity':
        return await this.modifyIntensity(originalTrack, params, newTrackId, requestId);

      default:
        return throwValidationError(`Unsupported edit action: ${params.action}`);
    }

    // This should never be reached due to the exhaustive switch above
    throw new Error('Unexpected code path in processEditAction');
  }

  private async replaceSection(
    originalTrack: any,
    params: EditMusicSectionParams,
    newTrackId: string,
    requestId: string
  ): Promise<{ sectionUrl: string; newTrackId: string; duration: number }> {
    // Simulate section replacement
    // In reality, this would involve audio segmentation and re-generation

    logger.info('Replacing music section', { requestId, bars: params.bars });

    // For simulation, return the original URL with metadata indicating the edit
    return {
      sectionUrl: originalTrack.streamUrl + `?edit=replace_${params.bars.from}_${params.bars.to}`,
      newTrackId,
      duration: originalTrack.meta?.duration || 0
    };
  }

  private async addLayer(
    originalTrack: any,
    params: EditMusicSectionParams,
    newTrackId: string,
    requestId: string
  ): Promise<{ sectionUrl: string; newTrackId: string; duration: number }> {
    logger.info('Adding layer to music section', {
      requestId,
      bars: params.bars,
      instrument: params.instrument
    });

    return {
      sectionUrl: originalTrack.streamUrl + `?edit=add_layer_${params.instrument}`,
      newTrackId,
      duration: originalTrack.meta?.duration || 0
    };
  }

  private async removeInstrument(
    originalTrack: any,
    params: EditMusicSectionParams,
    newTrackId: string,
    requestId: string
  ): Promise<{ sectionUrl: string; newTrackId: string; duration: number }> {
    logger.info('Removing instrument from music section', {
      requestId,
      bars: params.bars,
      instrument: params.instrument
    });

    return {
      sectionUrl: originalTrack.streamUrl + `?edit=remove_${params.instrument}`,
      newTrackId,
      duration: originalTrack.meta?.duration || 0
    };
  }

  private async modifyIntensity(
    originalTrack: any,
    params: EditMusicSectionParams,
    newTrackId: string,
    requestId: string
  ): Promise<{ sectionUrl: string; newTrackId: string; duration: number }> {
    logger.info('Modifying intensity of music section', {
      requestId,
      bars: params.bars,
      intensity: params.intensity
    });

    return {
      sectionUrl: originalTrack.streamUrl + `?edit=intensity_${params.intensity}`,
      newTrackId,
      duration: originalTrack.meta?.duration || 0
    };
  }
}

// Export singleton instance
export const editMusicSectionTool = new EditMusicSectionTool();