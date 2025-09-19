import type { APIError, AudioError } from '../types';
import { AudioSlot, ErrorCode } from '../types';

// Audio Utilities
export const AUDIO_CONSTANTS = {
  SAMPLE_RATE: 44100,
  BUFFER_SIZE: 4096,
  CROSSFADE_DURATION: 60, // ms
  DEFAULT_BPM: 120,
  BARS_PER_MEASURE: 4,
  LOOKAHEAD_BARS: 2,
} as const;

// API Constants for compatibility
export const API_CONSTANTS = {
  DEFAULT_BPM: 120,
  DEFAULT_BARS: 8,
  MAX_BARS: 32,
  MIN_BARS: 4,
  MAX_BPM: 200,
  MIN_BPM: 60,
  DEFAULT_TIMEOUT: 30000,
  MAX_TIMEOUT: 120000,
} as const;

// ElevenLabs Constants
export const ELEVENLABS_CONSTANTS = {
  DEFAULT_OUTPUT_FORMAT: 'mp3',
  MUSIC_MODEL: 'music_v1',
  CREDITS_PER_SFX_SECOND: 40,
  DEFAULT_MUSIC_LENGTH_MS: 16000,
  MAX_MUSIC_LENGTH_MS: 120000,
  MIN_MUSIC_LENGTH_MS: 1000,
} as const;

// HTTP Status Constants
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

// Rate Limit Constants
export const RATE_LIMIT = {
  WINDOW_MS: 15 * 60 * 1000, // 15 minutes
  MAX_REQUESTS: 100,
  MUSIC_MAX_REQUESTS: 10,
  SFX_MAX_REQUESTS: 20,
} as const;

// Audio Format Constants
export const AUDIO_FORMATS = {
  WAV: 'wav',
  MP3: 'mp3',
  OGG: 'ogg',
  FLAC: 'flac',
} as const;

// Session State Constants
export const SESSION_STATES = {
  ACTIVE: 'active',
  ENDED: 'ended',
  EXPIRED: 'expired',
  ERROR: 'error',
} as const;

export const AUDIO_SLOTS: AudioSlot[] = [AudioSlot.DRUMS, AudioSlot.BASS, AudioSlot.MELODY, AudioSlot.SFX];

/**
 * Calculate the duration in seconds for a given number of bars at a specific BPM
 */
export function calculateBarDuration(bars: number, bpm: number): number {
  const beatsPerBar = AUDIO_CONSTANTS.BARS_PER_MEASURE;
  const secondsPerBeat = 60 / bpm;
  return bars * beatsPerBar * secondsPerBeat;
}

/**
 * Calculate the current bar position based on elapsed time and BPM
 */
export function calculateCurrentBar(elapsedSeconds: number, bpm: number): number {
  const barDuration = calculateBarDuration(1, bpm);
  return Math.floor(elapsedSeconds / barDuration);
}

/**
 * Calculate the time offset to the next bar boundary
 */
export function timeToNextBar(elapsedSeconds: number, bpm: number): number {
  const barDuration = calculateBarDuration(1, bpm);
  const timeInCurrentBar = elapsedSeconds % barDuration;
  return barDuration - timeInCurrentBar;
}

/**
 * Check if a time position is at a bar boundary (within tolerance)
 */
export function isAtBarBoundary(
  elapsedSeconds: number,
  bpm: number,
  tolerance: number = 0.01
): boolean {
  const barDuration = calculateBarDuration(1, bpm);
  const timeInCurrentBar = elapsedSeconds % barDuration;
  return timeInCurrentBar < tolerance || timeInCurrentBar > barDuration - tolerance;
}

/**
 * Generate a unique track ID
 */
export function generateTrackId(): string {
  return `track_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Generate a unique session ID
 */
export function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Error Utilities
export function createAPIError(code: ErrorCode, message: string, details?: any): APIError {
  return { code, message, statusCode: 500, details };
}

export function createAudioError(
  type: AudioError['type'],
  message: string,
  details?: any
): AudioError {
  const error = new Error(message) as AudioError;
  error.type = type;
  error.details = details;
  return error;
}

export function isAPIError(error: unknown): error is APIError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'message' in error
  );
}

export function isAudioError(error: unknown): error is AudioError {
  return error instanceof Error && 'type' in error;
}

// URL Utilities
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export function createSignedUrl(baseUrl: string, token: string, expiresIn: number = 3600): string {
  const url = new URL(baseUrl);
  url.searchParams.set('token', token);
  url.searchParams.set('expires', (Date.now() + expiresIn * 1000).toString());
  return url.toString();
}

// Time Utilities
export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

export function formatBars(bars: number): string {
  return `${bars} bar${bars !== 1 ? 's' : ''}`;
}

// Validation Utilities
export function isValidBPM(bpm: number): boolean {
  return Number.isInteger(bpm) && bpm >= 60 && bpm <= 200;
}

export function isValidBarCount(bars: number): boolean {
  return Number.isInteger(bars) && bars >= 1 && bars <= 32;
}

export function isValidAudioSlot(slot: string): slot is AudioSlot {
  return AUDIO_SLOTS.includes(slot as AudioSlot);
}

// Audio Context Utilities
export function createAudioContext(sampleRate?: number): AudioContext {
  const context = new (window.AudioContext || (window as any).webkitAudioContext)({
    sampleRate: sampleRate || AUDIO_CONSTANTS.SAMPLE_RATE,
  });

  // Resume context if suspended (required by browsers after user interaction)
  if (context.state === 'suspended') {
    context.resume();
  }

  return context;
}

export function ensureAudioContextResumed(context: AudioContext): Promise<void> {
  if (context.state === 'suspended') {
    return context.resume();
  }
  return Promise.resolve();
}

// WebAudio Buffer Utilities
export function createEmptyBuffer(
  context: AudioContext,
  duration: number,
  channels: number = 2
): AudioBuffer {
  const sampleCount = Math.floor(duration * context.sampleRate);
  return context.createBuffer(channels, sampleCount, context.sampleRate);
}

export function fadeInBuffer(
  buffer: AudioBuffer,
  fadeInDuration: number
): AudioBuffer {
  const fadeInSamples = Math.floor(fadeInDuration * buffer.sampleRate);

  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const channelData = buffer.getChannelData(channel);

    for (let i = 0; i < Math.min(fadeInSamples, channelData.length); i++) {
      const gain = i / fadeInSamples;
      channelData[i] *= gain;
    }
  }

  return buffer;
}

export function fadeOutBuffer(
  buffer: AudioBuffer,
  fadeOutDuration: number
): AudioBuffer {
  const fadeOutSamples = Math.floor(fadeOutDuration * buffer.sampleRate);
  const startFade = buffer.length - fadeOutSamples;

  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const channelData = buffer.getChannelData(channel);

    for (let i = Math.max(0, startFade); i < channelData.length; i++) {
      const gain = (channelData.length - i) / fadeOutSamples;
      channelData[i] *= Math.max(0, gain);
    }
  }

  return buffer;
}

// Promise Utilities
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function timeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`Timeout after ${ms}ms`)), ms)
    ),
  ]);
}

// Environment Utilities
export function getEnvironment(): 'development' | 'production' | 'test' {
  if (typeof process !== 'undefined' && process.env.NODE_ENV) {
    return process.env.NODE_ENV as 'development' | 'production' | 'test';
  }
  return 'development';
}

export function isDevelopment(): boolean {
  return getEnvironment() === 'development';
}

export function isProduction(): boolean {
  return getEnvironment() === 'production';
}

// Debug Utilities
export function debugLog(message: string, ...args: any[]): void {
  if (isDevelopment()) {
    console.log(`[DJ Buddy] ${message}`, ...args);
  }
}

export function debugWarn(message: string, ...args: any[]): void {
  if (isDevelopment()) {
    console.warn(`[DJ Buddy] ${message}`, ...args);
  }
}

export function debugError(message: string, error?: any): void {
  if (isDevelopment()) {
    console.error(`[DJ Buddy] ${message}`, error);
  }
}