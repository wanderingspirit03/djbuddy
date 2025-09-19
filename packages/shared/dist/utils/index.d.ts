import type { APIError, AudioError } from '../types';
import { AudioSlot, ErrorCode } from '../types';
export declare const AUDIO_CONSTANTS: {
    readonly SAMPLE_RATE: 44100;
    readonly BUFFER_SIZE: 4096;
    readonly CROSSFADE_DURATION: 60;
    readonly DEFAULT_BPM: 120;
    readonly BARS_PER_MEASURE: 4;
    readonly LOOKAHEAD_BARS: 2;
};
export declare const API_CONSTANTS: {
    readonly DEFAULT_BPM: 120;
    readonly DEFAULT_BARS: 8;
    readonly MAX_BARS: 32;
    readonly MIN_BARS: 4;
    readonly MAX_BPM: 200;
    readonly MIN_BPM: 60;
    readonly DEFAULT_TIMEOUT: 30000;
    readonly MAX_TIMEOUT: 120000;
};
export declare const ELEVENLABS_CONSTANTS: {
    readonly DEFAULT_OUTPUT_FORMAT: "mp3";
    readonly MUSIC_MODEL: "music_v1";
    readonly CREDITS_PER_SFX_SECOND: 40;
    readonly DEFAULT_MUSIC_LENGTH_MS: 16000;
    readonly MAX_MUSIC_LENGTH_MS: 120000;
    readonly MIN_MUSIC_LENGTH_MS: 1000;
};
export declare const HTTP_STATUS: {
    readonly OK: 200;
    readonly CREATED: 201;
    readonly NO_CONTENT: 204;
    readonly BAD_REQUEST: 400;
    readonly UNAUTHORIZED: 401;
    readonly FORBIDDEN: 403;
    readonly NOT_FOUND: 404;
    readonly TOO_MANY_REQUESTS: 429;
    readonly INTERNAL_SERVER_ERROR: 500;
    readonly SERVICE_UNAVAILABLE: 503;
};
export declare const RATE_LIMIT: {
    readonly WINDOW_MS: number;
    readonly MAX_REQUESTS: 100;
    readonly MUSIC_MAX_REQUESTS: 10;
    readonly SFX_MAX_REQUESTS: 20;
};
export declare const AUDIO_FORMATS: {
    readonly WAV: "wav";
    readonly MP3: "mp3";
    readonly OGG: "ogg";
    readonly FLAC: "flac";
};
export declare const SESSION_STATES: {
    readonly ACTIVE: "active";
    readonly ENDED: "ended";
    readonly EXPIRED: "expired";
    readonly ERROR: "error";
};
export declare const AUDIO_SLOTS: AudioSlot[];
/**
 * Calculate the duration in seconds for a given number of bars at a specific BPM
 */
export declare function calculateBarDuration(bars: number, bpm: number): number;
/**
 * Calculate the current bar position based on elapsed time and BPM
 */
export declare function calculateCurrentBar(elapsedSeconds: number, bpm: number): number;
/**
 * Calculate the time offset to the next bar boundary
 */
export declare function timeToNextBar(elapsedSeconds: number, bpm: number): number;
/**
 * Check if a time position is at a bar boundary (within tolerance)
 */
export declare function isAtBarBoundary(elapsedSeconds: number, bpm: number, tolerance?: number): boolean;
/**
 * Generate a unique track ID
 */
export declare function generateTrackId(): string;
/**
 * Generate a unique session ID
 */
export declare function generateSessionId(): string;
export declare function createAPIError(code: ErrorCode, message: string, details?: any): APIError;
export declare function createAudioError(type: AudioError['type'], message: string, details?: any): AudioError;
export declare function isAPIError(error: unknown): error is APIError;
export declare function isAudioError(error: unknown): error is AudioError;
export declare function isValidUrl(url: string): boolean;
export declare function createSignedUrl(baseUrl: string, token: string, expiresIn?: number): string;
export declare function formatDuration(seconds: number): string;
export declare function formatBars(bars: number): string;
export declare function isValidBPM(bpm: number): boolean;
export declare function isValidBarCount(bars: number): boolean;
export declare function isValidAudioSlot(slot: string): slot is AudioSlot;
export declare function createAudioContext(sampleRate?: number): AudioContext;
export declare function ensureAudioContextResumed(context: AudioContext): Promise<void>;
export declare function createEmptyBuffer(context: AudioContext, duration: number, channels?: number): AudioBuffer;
export declare function fadeInBuffer(buffer: AudioBuffer, fadeInDuration: number): AudioBuffer;
export declare function fadeOutBuffer(buffer: AudioBuffer, fadeOutDuration: number): AudioBuffer;
export declare function delay(ms: number): Promise<void>;
export declare function timeout<T>(promise: Promise<T>, ms: number): Promise<T>;
export declare function getEnvironment(): 'development' | 'production' | 'test';
export declare function isDevelopment(): boolean;
export declare function isProduction(): boolean;
export declare function debugLog(message: string, ...args: any[]): void;
export declare function debugWarn(message: string, ...args: any[]): void;
export declare function debugError(message: string, error?: any): void;
