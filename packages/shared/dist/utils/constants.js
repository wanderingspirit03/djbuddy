"use strict";
/**
 * Constants for DJ Buddy
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.CORS_CONFIG = exports.SECURITY = exports.SESSION_STATES = exports.AUDIO_FORMATS = exports.TOOL_NAMES = exports.LOG_LEVELS = exports.RATE_LIMIT = exports.HTTP_STATUS = exports.ELEVENLABS_CONSTANTS = exports.API_CONSTANTS = void 0;
// API Configuration
exports.API_CONSTANTS = {
    DEFAULT_BARS: 8,
    MIN_BARS: 4,
    MAX_BARS: 32,
    DEFAULT_BPM: 120,
    MIN_BPM: 60,
    MAX_BPM: 200,
    DEFAULT_TOKEN_TTL: 7200, // 2 hours
    DEFAULT_CACHE_TTL: 3600, // 1 hour
    MAX_PROMPT_LENGTH: 2000,
    MAX_SFX_PROMPT_LENGTH: 1000,
    MIN_SFX_DURATION: 0.1,
    MAX_SFX_DURATION: 30
};
// ElevenLabs API Constants
exports.ELEVENLABS_CONSTANTS = {
    BASE_URL: 'https://api.elevenlabs.io',
    API_VERSION: 'v1',
    MUSIC_MODEL: 'music_v1',
    DEFAULT_OUTPUT_FORMAT: 'mp3_44100_128',
    MIN_MUSIC_LENGTH_MS: 10000, // 10 seconds
    MAX_MUSIC_LENGTH_MS: 300000, // 5 minutes
    CREDITS_PER_SFX_SECOND: 40
};
// HTTP Status Codes
exports.HTTP_STATUS = {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    TOO_MANY_REQUESTS: 429,
    INTERNAL_SERVER_ERROR: 500,
    SERVICE_UNAVAILABLE: 503
};
// Rate Limiting
exports.RATE_LIMIT = {
    WINDOW_MS: 15 * 60 * 1000, // 15 minutes
    MAX_REQUESTS: 100,
    MESSAGE: 'Too many requests from this IP, please try again later.'
};
// Logging Levels
exports.LOG_LEVELS = {
    ERROR: 'error',
    WARN: 'warn',
    INFO: 'info',
    DEBUG: 'debug'
};
// Tool Names
exports.TOOL_NAMES = {
    COMPOSE_MUSIC: 'compose_music',
    EDIT_MUSIC_SECTION: 'edit_music_section',
    GENERATE_SFX: 'generate_sfx',
    MIXDOWN: 'mixdown',
    MANAGE_SESSION: 'manage_session'
};
// Audio Formats
exports.AUDIO_FORMATS = {
    MP3: 'mp3',
    WAV: 'wav'
};
// Session States
exports.SESSION_STATES = {
    ACTIVE: 'active',
    ENDED: 'ended',
    ERROR: 'error'
};
// Security
exports.SECURITY = {
    BCRYPT_ROUNDS: 12,
    JWT_ALGORITHM: 'HS256',
    CSRF_TOKEN_LENGTH: 32,
    SESSION_COOKIE_NAME: 'djbuddy_session'
};
// CORS Configuration
exports.CORS_CONFIG = {
    CREDENTIALS: true,
    METHODS: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    ALLOWED_HEADERS: [
        'Origin',
        'X-Requested-With',
        'Content-Type',
        'Accept',
        'Authorization',
        'X-API-Key'
    ]
};
