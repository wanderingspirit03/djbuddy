/**
 * Generate SFX Tool
 * MCP tool for creating sound effects with timing control
 */

import { elevenLabsClient } from '../services/elevenLabsClient';
import { cacheService } from '../services/cacheService';
import { logger, logAudit } from '../utils/logger';
import {
  GenerateSfxParams,
  GenerateSfxResponse,
  generateSfxSchema,
  API_CONSTANTS,
  ELEVENLABS_CONSTANTS
} from '../shared';
import { throwValidationError, throwGenerationFailed } from '../middleware/errorHandler';

/**
 * Generate SFX Tool Handler
 */
export class GenerateSfxTool {
  async execute(
    params: GenerateSfxParams,
    requestId: string
  ): Promise<GenerateSfxResponse> {
    // Validate parameters
    const validation = generateSfxSchema.safeParse(params);
    if (!validation.success) {
      throwValidationError('Invalid generate SFX parameters', {
        errors: validation.error.errors
      });
    }

    const validatedParams = validation.data;

    logger.info('Generating sound effects', {
      requestId,
      prompt: validatedParams.prompt,
      seconds: validatedParams.seconds,
      style: validatedParams.style,
      complexity: validatedParams.complexity,
      loop: validatedParams.loop
    });

    try {
      // Build enhanced prompt with style and complexity
      const enhancedPrompt = buildEnhancedSfxPrompt(validatedParams);

      // Prepare ElevenLabs SFX request
      const sfxRequest = {
        prompt: enhancedPrompt,
        ...(validatedParams.seconds && { duration_seconds: validatedParams.seconds }),
        output_format: ELEVENLABS_CONSTANTS.DEFAULT_OUTPUT_FORMAT as any,
        prompt_influence: 0.8 // High prompt influence for precise control
      };

      // Generate SFX via ElevenLabs API
      const result = await elevenLabsClient.generateSoundEffects(sfxRequest, requestId);

      if (!result.success || !result.data) {
        throwGenerationFailed(
          result.error?.message || 'Failed to generate sound effects',
          { elevenlabsError: result.error }
        );
      }

      // Generate SFX ID and prepare response
      const sfxId = `sfx_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
      const duration = result.data.metadata.duration_ms / 1000;

      const response: GenerateSfxResponse = {
        success: true,
        sfxId,
        url: result.data.audio_url,
        duration,
        loop: validatedParams.loop || false,
        meta: {
          prompt: validatedParams.prompt,
          style: validatedParams.style,
          complexity: validatedParams.complexity
        },
        timestamp: new Date().toISOString()
      };

      // Cache the generation result
      cacheService.setGenerationResult(sfxId, {
        ...response,
        elevenlabsGenerationId: result.data.generation_id,
        originalParams: validatedParams
      });

      // Calculate cost estimate (40 credits per second)
      const estimatedCost = Math.ceil(duration * ELEVENLABS_CONSTANTS.CREDITS_PER_SFX_SECOND);

      logAudit('sfx_generated', {
        requestId,
        sfxId,
        elevenlabsGenerationId: result.data.generation_id,
        duration,
        estimatedCost,
        loop: validatedParams.loop
      });

      return response;

    } catch (error) {
      logger.error('SFX generation failed', {
        requestId,
        error: error instanceof Error ? error.message : 'Unknown error',
        params: validatedParams
      });

      if (error instanceof Error && error.name === 'AppError') {
        throw error;
      }

      throwGenerationFailed(
        'Sound effects generation failed due to an unexpected error',
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }
}

/**
 * Build enhanced prompt for SFX generation
 */
function buildEnhancedSfxPrompt(params: GenerateSfxParams): string {
  let prompt = params.prompt;

  // Add style context
  if (params.style) {
    const styleMap: Record<string, string> = {
      cinematic: 'cinematic, movie-like, dramatic',
      electronic: 'electronic, digital, synthesized',
      ambient: 'ambient, atmospheric, ethereal',
      impact: 'impactful, punchy, sharp',
      transition: 'smooth transition, swoosh, movement'
    };

    const styleDescription = styleMap[params.style] || params.style;
    prompt = `${styleDescription} ${prompt}`;
  }

  // Add complexity context
  if (params.complexity) {
    const complexityMap: Record<string, string> = {
      simple: 'simple, clean, minimal',
      moderate: 'layered, textured',
      complex: 'complex, rich, multi-layered'
    };

    const complexityDescription = complexityMap[params.complexity];
    if (complexityDescription) {
      prompt = `${complexityDescription} ${prompt}`;
    }
  }

  // Add loop context
  if (params.loop) {
    prompt = `${prompt}, seamlessly looping, perfect loop`;
  }

  // Add duration context for better generation
  if (params.seconds) {
    if (params.seconds < 1) {
      prompt = `quick ${prompt}`;
    } else if (params.seconds > 10) {
      prompt = `extended ${prompt}`;
    }
  }

  return prompt;
}

// Export singleton instance
export const generateSfxTool = new GenerateSfxTool();