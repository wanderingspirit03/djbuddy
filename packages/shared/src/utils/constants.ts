/**
 * Constants for DJ Buddy
 */

// API Configuration
export const API_CONSTANTS = {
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
} as const;

// ElevenLabs API Constants
export const ELEVENLABS_CONSTANTS = {
  BASE_URL: 'https://api.elevenlabs.io',
  API_VERSION: 'v1',
  MUSIC_MODEL: 'music_v1',
  DEFAULT_OUTPUT_FORMAT: 'mp3_44100_128',
  MIN_MUSIC_LENGTH_MS: 10000, // 10 seconds
  MAX_MUSIC_LENGTH_MS: 300000, // 5 minutes
  CREDITS_PER_SFX_SECOND: 40
} as const;

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503
} as const;

// Rate Limiting
export const RATE_LIMIT = {
  WINDOW_MS: 15 * 60 * 1000, // 15 minutes
  MAX_REQUESTS: 100,
  MESSAGE: 'Too many requests from this IP, please try again later.'
} as const;

// Logging Levels
export const LOG_LEVELS = {
  ERROR: 'error',
  WARN: 'warn',
  INFO: 'info',
  DEBUG: 'debug'
} as const;

// Tool Names
export const TOOL_NAMES = {
  COMPOSE_MUSIC: 'compose_music',
  EDIT_MUSIC_SECTION: 'edit_music_section',
  GENERATE_SFX: 'generate_sfx',
  MIXDOWN: 'mixdown',
  MANAGE_SESSION: 'manage_session'
} as const;

// Audio Formats
export const AUDIO_FORMATS = {
  MP3: 'mp3',
  WAV: 'wav'
} as const;

// Session States
export const SESSION_STATES = {
  ACTIVE: 'active',
  ENDED: 'ended',
  ERROR: 'error'
} as const;

// Security
export const SECURITY = {
  BCRYPT_ROUNDS: 12,
  JWT_ALGORITHM: 'HS256',
  CSRF_TOKEN_LENGTH: 32,
  SESSION_COOKIE_NAME: 'djbuddy_session'
} as const;

// CORS Configuration
export const CORS_CONFIG = {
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
} as const;