/**
 * ElevenLabs API Client
 * Wrapper for ElevenLabs SDK with error handling and logging
 */

import { ElevenLabsClient as ElevenLabsSDK } from '@elevenlabs/elevenlabs-js';
import { elevenLabsConfig } from '../config/environment';
import { logger, logAudit } from '../utils/logger';
import { audioStorageService } from './audioStorageService';
import { throwExternalAPIError } from '../middleware/errorHandler';
import {
  ConversationTokenRequest,
  ConversationTokenResponse,
  MusicGenerationRequest,
  MusicGenerationResponse,
  SoundEffectsRequest,
  SoundEffectsResponse,
  ElevenLabsAPIResponse
} from '../shared';

/**
 * ElevenLabs API Client Class
 */
export class ElevenLabsClient {
  private client: ElevenLabsSDK;

  constructor() {
    this.client = new ElevenLabsSDK({
      apiKey: elevenLabsConfig.apiKey
    });
  }

  /**
   * Generate conversation token for WebRTC sessions
   */
  async generateConversationToken(
    request: ConversationTokenRequest,
    requestId: string
  ): Promise<ElevenLabsAPIResponse<ConversationTokenResponse>> {
    try {
      logger.info('Generating conversation token', {
        requestId,
        agentId: request.agent_id,
        participantName: request.participant_name
      });

      const response = await fetch(`${elevenLabsConfig.baseUrl}/v1/convai/conversation/token`, {
        method: 'GET',
        headers: {
          'xi-api-key': elevenLabsConfig.apiKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(request)
      });

      if (!response.ok) {
        const errorText = await response.text();
        logger.error('Conversation token generation failed', {
          requestId,
          status: response.status,
          error: errorText
        });

        throwExternalAPIError(
          `ElevenLabs API error: ${response.status}`,
          { status: response.status, error: errorText }
        );
      }

      const data: ConversationTokenResponse = await response.json();

      logAudit('conversation_token_generated', {
        requestId,
        agentId: request.agent_id,
        expiresAt: data.expires_at
      });

      return {
        success: true,
        data
      };
    } catch (error) {
      logger.error('Conversation token generation error', {
        requestId,
        error: error instanceof Error ? error.message : 'Unknown error'
      });

      return {
        success: false,
        error: {
          code: 'CONVERSATION_TOKEN_FAILED',
          message: error instanceof Error ? error.message : 'Failed to generate conversation token'
        }
      };
    }
  }

  /**
   * Generate music using ElevenLabs Music API
   */
  async generateMusic(
    request: MusicGenerationRequest,
    requestId: string
  ): Promise<ElevenLabsAPIResponse<MusicGenerationResponse>> {
    try {
      logger.info('Generating music', {
        requestId,
        prompt: request.prompt.substring(0, 100) + '...',
        musicLengthMs: request.music_length_ms,
        modelId: request.model_id
      });

      // Use the new SDK's music.compose method
      const track = await this.client.music.compose({
        prompt: request.prompt,
        musicLengthMs: request.music_length_ms,
        modelId: request.model_id || 'music_v1'
      });

      // The SDK returns audio data directly, we need to handle it differently
      // Store the audio and get accessible URL
      const audioUrl = await this.handleAudioResponse(track, requestId, 'music');

      const data: MusicGenerationResponse = {
        generation_id: `gen_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`,
        audio_url: audioUrl,
        metadata: {
          duration_ms: request.music_length_ms || 16000, // Default fallback
          model_id: request.model_id || 'music_v1',
          prompt: request.prompt
        }
      };

      logAudit('music_generated', {
        requestId,
        generationId: data.generation_id,
        durationMs: data.metadata.duration_ms,
        prompt: request.prompt.substring(0, 100) + '...'
      });

      return {
        success: true,
        data
      };
    } catch (error) {
      logger.error('Music generation error', {
        requestId,
        error: error instanceof Error ? error.message : 'Unknown error'
      });

      return {
        success: false,
        error: {
          code: 'MUSIC_GENERATION_FAILED',
          message: error instanceof Error ? error.message : 'Failed to generate music'
        }
      };
    }
  }

  /**
   * Generate sound effects using ElevenLabs SFX API
   */
  async generateSoundEffects(
    request: SoundEffectsRequest,
    requestId: string
  ): Promise<ElevenLabsAPIResponse<SoundEffectsResponse>> {
    try {
      logger.info('Generating sound effects', {
        requestId,
        prompt: request.prompt,
        durationSeconds: request.duration_seconds
      });

      // Use the new SDK's textToSoundEffects.convert method
      const sfx = await this.client.textToSoundEffects.convert({
        text: request.prompt,
        durationSeconds: request.duration_seconds,
        promptInfluence: request.prompt_influence || 0.3,
        loop: request.loop || false
      });

      // Handle the audio response
      const audioUrl = await this.handleAudioResponse(sfx, requestId, 'sfx');

      const data: SoundEffectsResponse = {
        generation_id: `sfx_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`,
        audio_url: audioUrl,
        metadata: {
          duration_ms: (request.duration_seconds || 5) * 1000, // Convert to ms
          prompt: request.prompt,
          loop: request.loop || false
        }
      };

      logAudit('sound_effects_generated', {
        requestId,
        generationId: data.generation_id,
        durationMs: data.metadata.duration_ms,
        prompt: request.prompt
      });

      return {
        success: true,
        data
      };
    } catch (error) {
      logger.error('Sound effects generation error', {
        requestId,
        error: error instanceof Error ? error.message : 'Unknown error'
      });

      return {
        success: false,
        error: {
          code: 'SFX_GENERATION_FAILED',
          message: error instanceof Error ? error.message : 'Failed to generate sound effects'
        }
      };
    }
  }

  /**
   * Handle audio response from ElevenLabs SDK
   * Stores audio temporarily and returns accessible URL
   */
  private async handleAudioResponse(audioData: any, requestId: string, type: 'music' | 'sfx' = 'music'): Promise<string> {
    try {
      let audioBuffer: Buffer;

      // The SDK returns audio as a ReadableStream or Buffer
      if (audioData instanceof ReadableStream) {
        // Convert stream to buffer
        const reader = audioData.getReader();
        const chunks: Uint8Array[] = [];

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
        }

        // Combine chunks into single buffer
        const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
        const combinedArray = new Uint8Array(totalLength);
        let offset = 0;

        for (const chunk of chunks) {
          combinedArray.set(chunk, offset);
          offset += chunk.length;
        }

        audioBuffer = Buffer.from(combinedArray);
      } else if (Buffer.isBuffer(audioData)) {
        // Direct buffer handling
        audioBuffer = audioData;
      } else if (typeof audioData === 'string' && audioData.startsWith('data:')) {
        // Handle data URL format
        const base64Data = audioData.split(',')[1];
        audioBuffer = Buffer.from(base64Data, 'base64');
      } else {
        // Fallback - try to treat as buffer or URL
        logger.warn('Unexpected audio data format', { requestId, type: typeof audioData });
        return audioData.toString();
      }

      // Store the audio buffer and get accessible URL
      const generationId = `${type}_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
      const audioUrl = await audioStorageService.storeAudio(
        audioBuffer,
        {
          generationId,
          type,
          duration: undefined // Will be calculated if needed
        },
        requestId
      );

      logger.info('Audio stored successfully', {
        requestId,
        generationId,
        audioUrl,
        type,
        bufferSize: audioBuffer.length
      });

      return audioUrl;
    } catch (error) {
      logger.error('Audio handling error', {
        requestId,
        error: error instanceof Error ? error.message : 'Unknown error'
      });

      // Return a placeholder URL in case of error
      throw new Error(`Failed to handle audio response: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Health check for ElevenLabs API
   */
  async healthCheck(requestId: string): Promise<boolean> {
    try {
      // Use the SDK's user endpoint for health check
      const user = await this.client.user.get();

      const isHealthy = !!user;

      logger.info('ElevenLabs health check', {
        requestId,
        healthy: isHealthy,
        userId: user?.user_id
      });

      return isHealthy;
    } catch (error) {
      logger.error('ElevenLabs health check failed', {
        requestId,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      return false;
    }
  }
}

// Export singleton instance
export const elevenLabsClient = new ElevenLabsClient();