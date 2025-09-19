/**
 * Audio Storage Service
 * Handles temporary storage and URL management for generated audio files
 */

import { createWriteStream, existsSync, mkdirSync, unlinkSync } from 'fs';
import { join } from 'path';
import { logger } from '../utils/logger';
import crypto from 'crypto';

interface StoredAudio {
  id: string;
  filePath: string;
  url: string;
  expiresAt: Date;
  metadata: {
    generationId: string;
    trackId?: string;
    duration?: number;
    type: 'music' | 'sfx';
  };
}

/**
 * Audio Storage Service Class
 */
export class AudioStorageService {
  private storedAudios = new Map<string, StoredAudio>();
  private readonly baseDir = join(process.cwd(), 'temp', 'audio');
  private readonly urlPrefix = '/api/audio';
  private readonly maxAge = 30 * 60 * 1000; // 30 minutes
  private cleanupInterval?: NodeJS.Timeout;

  constructor() {
    this.ensureDirectoryExists();
    this.startCleanupTimer();
  }

  /**
   * Ensure the audio storage directory exists
   */
  private ensureDirectoryExists(): void {
    if (!existsSync(this.baseDir)) {
      mkdirSync(this.baseDir, { recursive: true });
      logger.info('Created audio storage directory', { path: this.baseDir });
    }
  }

  /**
   * Store audio buffer and return URL
   */
  async storeAudio(
    audioBuffer: Buffer,
    metadata: StoredAudio['metadata'],
    requestId: string
  ): Promise<string> {
    try {
      const audioId = this.generateAudioId();
      const fileName = `${audioId}.mp3`;
      const filePath = join(this.baseDir, fileName);
      const url = `${this.urlPrefix}/${audioId}`;
      const expiresAt = new Date(Date.now() + this.maxAge);

      // Write audio buffer to file
      await this.writeAudioFile(audioBuffer, filePath);

      // Store audio metadata
      const storedAudio: StoredAudio = {
        id: audioId,
        filePath,
        url,
        expiresAt,
        metadata
      };

      this.storedAudios.set(audioId, storedAudio);

      logger.info('Audio stored successfully', {
        requestId,
        audioId,
        filePath,
        url,
        expiresAt: expiresAt.toISOString(),
        type: metadata.type,
        generationId: metadata.generationId
      });

      return url;
    } catch (error) {
      logger.error('Failed to store audio', {
        requestId,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      throw error;
    }
  }

  /**
   * Store audio from data URL (base64)
   */
  async storeAudioFromDataUrl(
    dataUrl: string,
    metadata: StoredAudio['metadata'],
    requestId: string
  ): Promise<string> {
    try {
      // Extract base64 data from data URL
      const base64Data = dataUrl.split(',')[1];
      if (!base64Data) {
        throw new Error('Invalid data URL format');
      }

      // Convert base64 to buffer
      const audioBuffer = Buffer.from(base64Data, 'base64');

      return await this.storeAudio(audioBuffer, metadata, requestId);
    } catch (error) {
      logger.error('Failed to store audio from data URL', {
        requestId,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      throw error;
    }
  }

  /**
   * Get stored audio by ID
   */
  getAudio(audioId: string): StoredAudio | null {
    const storedAudio = this.storedAudios.get(audioId);

    if (!storedAudio) {
      return null;
    }

    // Check if expired
    if (Date.now() > storedAudio.expiresAt.getTime()) {
      this.removeAudio(audioId);
      return null;
    }

    return storedAudio;
  }

  /**
   * Get audio file path for serving
   */
  getAudioFilePath(audioId: string): string | null {
    const storedAudio = this.getAudio(audioId);
    return storedAudio?.filePath || null;
  }

  /**
   * Remove stored audio
   */
  removeAudio(audioId: string): void {
    const storedAudio = this.storedAudios.get(audioId);

    if (storedAudio) {
      try {
        // Delete file if it exists
        if (existsSync(storedAudio.filePath)) {
          unlinkSync(storedAudio.filePath);
        }

        // Remove from map
        this.storedAudios.delete(audioId);

        logger.info('Audio removed', {
          audioId,
          filePath: storedAudio.filePath
        });
      } catch (error) {
        logger.error('Failed to remove audio', {
          audioId,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }
  }

  /**
   * Clean up expired audio files
   */
  private cleanupExpiredAudios(): void {
    const now = Date.now();
    const expiredIds: string[] = [];

    for (const [audioId, storedAudio] of this.storedAudios.entries()) {
      if (now > storedAudio.expiresAt.getTime()) {
        expiredIds.push(audioId);
      }
    }

    if (expiredIds.length > 0) {
      logger.info('Cleaning up expired audio files', {
        expiredCount: expiredIds.length,
        audioIds: expiredIds
      });

      expiredIds.forEach(audioId => this.removeAudio(audioId));
    }
  }

  /**
   * Start automatic cleanup timer
   */
  private startCleanupTimer(): void {
    // Run cleanup every 5 minutes
    this.cleanupInterval = setInterval(() => {
      this.cleanupExpiredAudios();
    }, 5 * 60 * 1000);

    logger.info('Audio cleanup timer started', {
      intervalMs: 5 * 60 * 1000
    });
  }

  /**
   * Stop cleanup timer
   */
  stopCleanupTimer(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = undefined;
      logger.info('Audio cleanup timer stopped');
    }
  }

  /**
   * Get storage statistics
   */
  getStats(): {
    totalFiles: number;
    activeFiles: number;
    expiredFiles: number;
    totalSizeBytes: number;
  } {
    const now = Date.now();
    let activeFiles = 0;
    let expiredFiles = 0;
    let totalSizeBytes = 0;

    for (const storedAudio of this.storedAudios.values()) {
      if (now > storedAudio.expiresAt.getTime()) {
        expiredFiles++;
      } else {
        activeFiles++;
      }

      try {
        const stats = require('fs').statSync(storedAudio.filePath);
        totalSizeBytes += stats.size;
      } catch (error) {
        // File might not exist, ignore
      }
    }

    return {
      totalFiles: this.storedAudios.size,
      activeFiles,
      expiredFiles,
      totalSizeBytes
    };
  }

  /**
   * Generate unique audio ID
   */
  private generateAudioId(): string {
    return crypto.randomBytes(16).toString('hex');
  }

  /**
   * Write audio buffer to file
   */
  private async writeAudioFile(buffer: Buffer, filePath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const writeStream = createWriteStream(filePath);

      writeStream.on('error', reject);
      writeStream.on('finish', resolve);

      writeStream.write(buffer);
      writeStream.end();
    });
  }

  /**
   * Cleanup all stored files on shutdown
   */
  async shutdown(): Promise<void> {
    logger.info('Shutting down audio storage service');

    // Stop cleanup timer
    this.stopCleanupTimer();

    // Remove all stored files
    for (const audioId of this.storedAudios.keys()) {
      this.removeAudio(audioId);
    }

    logger.info('Audio storage service shutdown complete');
  }
}

// Export singleton instance
export const audioStorageService = new AudioStorageService();

// Handle graceful shutdown
process.on('SIGTERM', () => audioStorageService.shutdown());
process.on('SIGINT', () => audioStorageService.shutdown());