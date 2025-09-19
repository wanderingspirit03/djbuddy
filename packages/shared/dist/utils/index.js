"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AUDIO_SLOTS = exports.SESSION_STATES = exports.AUDIO_FORMATS = exports.RATE_LIMIT = exports.HTTP_STATUS = exports.ELEVENLABS_CONSTANTS = exports.API_CONSTANTS = exports.AUDIO_CONSTANTS = void 0;
exports.calculateBarDuration = calculateBarDuration;
exports.calculateCurrentBar = calculateCurrentBar;
exports.timeToNextBar = timeToNextBar;
exports.isAtBarBoundary = isAtBarBoundary;
exports.generateTrackId = generateTrackId;
exports.generateSessionId = generateSessionId;
exports.createAPIError = createAPIError;
exports.createAudioError = createAudioError;
exports.isAPIError = isAPIError;
exports.isAudioError = isAudioError;
exports.isValidUrl = isValidUrl;
exports.createSignedUrl = createSignedUrl;
exports.formatDuration = formatDuration;
exports.formatBars = formatBars;
exports.isValidBPM = isValidBPM;
exports.isValidBarCount = isValidBarCount;
exports.isValidAudioSlot = isValidAudioSlot;
exports.createAudioContext = createAudioContext;
exports.ensureAudioContextResumed = ensureAudioContextResumed;
exports.createEmptyBuffer = createEmptyBuffer;
exports.fadeInBuffer = fadeInBuffer;
exports.fadeOutBuffer = fadeOutBuffer;
exports.delay = delay;
exports.timeout = timeout;
exports.getEnvironment = getEnvironment;
exports.isDevelopment = isDevelopment;
exports.isProduction = isProduction;
exports.debugLog = debugLog;
exports.debugWarn = debugWarn;
exports.debugError = debugError;
const types_1 = require("../types");
// Audio Utilities
exports.AUDIO_CONSTANTS = {
    SAMPLE_RATE: 44100,
    BUFFER_SIZE: 4096,
    CROSSFADE_DURATION: 60, // ms
    DEFAULT_BPM: 120,
    BARS_PER_MEASURE: 4,
    LOOKAHEAD_BARS: 2,
};
// API Constants for compatibility
exports.API_CONSTANTS = {
    DEFAULT_BPM: 120,
    DEFAULT_BARS: 8,
    MAX_BARS: 32,
    MIN_BARS: 4,
    MAX_BPM: 200,
    MIN_BPM: 60,
    DEFAULT_TIMEOUT: 30000,
    MAX_TIMEOUT: 120000,
};
// ElevenLabs Constants
exports.ELEVENLABS_CONSTANTS = {
    DEFAULT_OUTPUT_FORMAT: 'mp3',
    MUSIC_MODEL: 'music_v1',
    CREDITS_PER_SFX_SECOND: 40,
    DEFAULT_MUSIC_LENGTH_MS: 16000,
    MAX_MUSIC_LENGTH_MS: 120000,
    MIN_MUSIC_LENGTH_MS: 1000,
};
// HTTP Status Constants
exports.HTTP_STATUS = {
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
};
// Rate Limit Constants
exports.RATE_LIMIT = {
    WINDOW_MS: 15 * 60 * 1000, // 15 minutes
    MAX_REQUESTS: 100,
    MUSIC_MAX_REQUESTS: 10,
    SFX_MAX_REQUESTS: 20,
};
// Audio Format Constants
exports.AUDIO_FORMATS = {
    WAV: 'wav',
    MP3: 'mp3',
    OGG: 'ogg',
    FLAC: 'flac',
};
// Session State Constants
exports.SESSION_STATES = {
    ACTIVE: 'active',
    ENDED: 'ended',
    EXPIRED: 'expired',
    ERROR: 'error',
};
exports.AUDIO_SLOTS = [types_1.AudioSlot.DRUMS, types_1.AudioSlot.BASS, types_1.AudioSlot.MELODY, types_1.AudioSlot.SFX];
/**
 * Calculate the duration in seconds for a given number of bars at a specific BPM
 */
function calculateBarDuration(bars, bpm) {
    const beatsPerBar = exports.AUDIO_CONSTANTS.BARS_PER_MEASURE;
    const secondsPerBeat = 60 / bpm;
    return bars * beatsPerBar * secondsPerBeat;
}
/**
 * Calculate the current bar position based on elapsed time and BPM
 */
function calculateCurrentBar(elapsedSeconds, bpm) {
    const barDuration = calculateBarDuration(1, bpm);
    return Math.floor(elapsedSeconds / barDuration);
}
/**
 * Calculate the time offset to the next bar boundary
 */
function timeToNextBar(elapsedSeconds, bpm) {
    const barDuration = calculateBarDuration(1, bpm);
    const timeInCurrentBar = elapsedSeconds % barDuration;
    return barDuration - timeInCurrentBar;
}
/**
 * Check if a time position is at a bar boundary (within tolerance)
 */
function isAtBarBoundary(elapsedSeconds, bpm, tolerance = 0.01) {
    const barDuration = calculateBarDuration(1, bpm);
    const timeInCurrentBar = elapsedSeconds % barDuration;
    return timeInCurrentBar < tolerance || timeInCurrentBar > barDuration - tolerance;
}
/**
 * Generate a unique track ID
 */
function generateTrackId() {
    return `track_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}
/**
 * Generate a unique session ID
 */
function generateSessionId() {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}
// Error Utilities
function createAPIError(code, message, details) {
    return { code, message, statusCode: 500, details };
}
function createAudioError(type, message, details) {
    const error = new Error(message);
    error.type = type;
    error.details = details;
    return error;
}
function isAPIError(error) {
    return (typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        'message' in error);
}
function isAudioError(error) {
    return error instanceof Error && 'type' in error;
}
// URL Utilities
function isValidUrl(url) {
    try {
        new URL(url);
        return true;
    }
    catch {
        return false;
    }
}
function createSignedUrl(baseUrl, token, expiresIn = 3600) {
    const url = new URL(baseUrl);
    url.searchParams.set('token', token);
    url.searchParams.set('expires', (Date.now() + expiresIn * 1000).toString());
    return url.toString();
}
// Time Utilities
function formatDuration(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}
function formatBars(bars) {
    return `${bars} bar${bars !== 1 ? 's' : ''}`;
}
// Validation Utilities
function isValidBPM(bpm) {
    return Number.isInteger(bpm) && bpm >= 60 && bpm <= 200;
}
function isValidBarCount(bars) {
    return Number.isInteger(bars) && bars >= 1 && bars <= 32;
}
function isValidAudioSlot(slot) {
    return exports.AUDIO_SLOTS.includes(slot);
}
// Audio Context Utilities
function createAudioContext(sampleRate) {
    const context = new (window.AudioContext || window.webkitAudioContext)({
        sampleRate: sampleRate || exports.AUDIO_CONSTANTS.SAMPLE_RATE,
    });
    // Resume context if suspended (required by browsers after user interaction)
    if (context.state === 'suspended') {
        context.resume();
    }
    return context;
}
function ensureAudioContextResumed(context) {
    if (context.state === 'suspended') {
        return context.resume();
    }
    return Promise.resolve();
}
// WebAudio Buffer Utilities
function createEmptyBuffer(context, duration, channels = 2) {
    const sampleCount = Math.floor(duration * context.sampleRate);
    return context.createBuffer(channels, sampleCount, context.sampleRate);
}
function fadeInBuffer(buffer, fadeInDuration) {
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
function fadeOutBuffer(buffer, fadeOutDuration) {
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
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
function timeout(promise, ms) {
    return Promise.race([
        promise,
        new Promise((_, reject) => setTimeout(() => reject(new Error(`Timeout after ${ms}ms`)), ms)),
    ]);
}
// Environment Utilities
function getEnvironment() {
    if (typeof process !== 'undefined' && process.env.NODE_ENV) {
        return process.env.NODE_ENV;
    }
    return 'development';
}
function isDevelopment() {
    return getEnvironment() === 'development';
}
function isProduction() {
    return getEnvironment() === 'production';
}
// Debug Utilities
function debugLog(message, ...args) {
    if (isDevelopment()) {
        console.log(`[DJ Buddy] ${message}`, ...args);
    }
}
function debugWarn(message, ...args) {
    if (isDevelopment()) {
        console.warn(`[DJ Buddy] ${message}`, ...args);
    }
}
function debugError(message, error) {
    if (isDevelopment()) {
        console.error(`[DJ Buddy] ${message}`, error);
    }
}
