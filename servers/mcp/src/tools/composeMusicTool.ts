/**
 * Compose Music Tool
 * MCP tool for generating new music tracks with AI
 */

import { elevenLabsClient } from '../services/elevenLabsClient';
import { cacheService } from '../services/cacheService';
import { logger, logAudit } from '../utils/logger';
import { calculateMusicTiming, constrainTimingForAPI, getBPMForGenre } from '../utils/timingUtils';
import {
  ComposeMusicParamsSchema,
  ComposeMusicResponseSchema,
  API_CONSTANTS,
  ELEVENLABS_CONSTANTS
} from '../shared';

// Type aliases for backward compatibility
type ComposeMusicParams = import('zod').infer<typeof ComposeMusicParamsSchema>;
type ComposeMusicResponse = import('zod').infer<typeof ComposeMusicResponseSchema>;
import { throwValidationError, throwGenerationFailed } from '../middleware/errorHandler';

/**
 * Compose Music Tool Handler
 */
export class ComposeMusicTool {
  async execute(
    params: ComposeMusicParams,
    requestId: string
  ): Promise<ComposeMusicResponse> {
    // Validate parameters
    const validation = ComposeMusicParamsSchema.safeParse(params);
    if (!validation.success) {
      throwValidationError('Invalid compose music parameters', {
        errors: validation.error.errors
      });
    }

    const validatedParams = validation.data;

    logger.info('Composing music', {
      requestId,
      prompt: validatedParams.prompt.substring(0, 100) + '...',
      mood: validatedParams.mood,
      bpm: validatedParams.bpm,
      key: validatedParams.key,
      bars: validatedParams.bars,
      vocals: validatedParams.vocals,
      seed: validatedParams.seed
    });

    try {
      // Calculate precise timing using bar synchronization utilities
      const bpm = validatedParams.bpm || API_CONSTANTS.DEFAULT_BPM;
      const bars = validatedParams.bars || API_CONSTANTS.DEFAULT_BARS;

      // Calculate music timing with bar synchronization
      const timing = calculateMusicTiming({ bpm, bars, beatsPerBar: 4 });

      // Ensure timing constraints for ElevenLabs API
      const constrainedTiming = constrainTimingForAPI(timing);

      logger.info('Bar-synchronized timing calculated', {
        requestId,
        originalBars: bars,
        constrainedBars: constrainedTiming.bars,
        originalDurationMs: timing.durationMs,
        constrainedDurationMs: constrainedTiming.durationMs,
        bpm: constrainedTiming.bpm,
        beatDurationMs: constrainedTiming.beatDurationMs,
        barDurationMs: constrainedTiming.barDurationMs
      });

      // Build enhanced prompt
      const enhancedPrompt = buildEnhancedPrompt(validatedParams);

      // Prepare ElevenLabs request with precise timing
      const musicRequest = {
        prompt: enhancedPrompt,
        music_length_ms: constrainedTiming.durationMs,
        output_format: ELEVENLABS_CONSTANTS.DEFAULT_OUTPUT_FORMAT as any,
        model_id: ELEVENLABS_CONSTANTS.MUSIC_MODEL,
        ...(validatedParams.seed && { seed: validatedParams.seed })
      };

      // Generate music via ElevenLabs API
      const result = await elevenLabsClient.generateMusic(musicRequest, requestId);

      if (!result.success || !result.data) {
        throwGenerationFailed(
          result.error?.message || 'Failed to generate music',
          { elevenlabsError: result.error }
        );
      }

      // Generate track ID and prepare response
      const trackId = `track_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;

      const response: ComposeMusicResponse = {
        success: true,
        trackId,
        streamUrl: result.data.audio_url,
        meta: {
          duration: constrainedTiming.durationSeconds,
          bpm: constrainedTiming.bpm,
          key: validatedParams.key || 'C major',
          bars: constrainedTiming.bars,
          prompt: validatedParams.prompt,
          seed: validatedParams.seed,
          // Add bar synchronization metadata
          beatDurationMs: constrainedTiming.beatDurationMs,
          barDurationMs: constrainedTiming.barDurationMs,
          beatsPerBar: constrainedTiming.beatsPerBar
        },
        timestamp: new Date().toISOString()
      };

      // Cache the generation result
      cacheService.setGenerationResult(trackId, {
        ...response,
        elevenlabsGenerationId: result.data.generation_id,
        originalParams: validatedParams
      });

      logAudit('music_composed', {
        requestId,
        trackId,
        elevenlabsGenerationId: result.data.generation_id,
        duration: response.meta.duration,
        bars: response.meta.bars,
        bpm: response.meta.bpm
      });

      return response;

    } catch (error) {
      logger.error('Music composition failed', {
        requestId,
        error: error instanceof Error ? error.message : 'Unknown error',
        params: validatedParams
      });

      if (error instanceof Error && error.name === 'AppError') {
        throw error;
      }

      throwGenerationFailed(
        'Music composition failed due to an unexpected error',
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }
}

/**
 * Build enhanced prompt with context
 */
function buildEnhancedPrompt(params: ComposeMusicParams): string {
  let prompt = params.prompt;

  // Add mood context
  if (params.mood) {
    prompt = `${prompt}. Mood: ${params.mood}`;
  }

  // Add musical context
  if (params.bpm) {
    prompt = `${prompt}. Tempo: ${params.bpm} BPM`;
  }

  if (params.key) {
    prompt = `${prompt}. Key: ${params.key}`;
  }

  // Add production context
  if (params.vocals) {
    prompt = `${prompt}. Include vocals`;
  } else {
    prompt = `${prompt}. Instrumental only`;
  }

  // Add structure context for bars
  const bars = params.bars || API_CONSTANTS.DEFAULT_BARS;
  if (bars <= 8) {
    prompt = `${prompt}. Short section, ${bars} bars`;
  } else if (bars <= 16) {
    prompt = `${prompt}. Medium section, ${bars} bars`;
  } else {
    prompt = `${prompt}. Extended section, ${bars} bars`;
  }

  return prompt;
}

// Export singleton instance
export const composeMusicTool = new ComposeMusicTool();