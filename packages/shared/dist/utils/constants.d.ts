/**
 * Constants for DJ Buddy
 */
export declare const API_CONSTANTS: {
    readonly DEFAULT_BARS: 8;
    readonly MIN_BARS: 4;
    readonly MAX_BARS: 32;
    readonly DEFAULT_BPM: 120;
    readonly MIN_BPM: 60;
    readonly MAX_BPM: 200;
    readonly DEFAULT_TOKEN_TTL: 7200;
    readonly DEFAULT_CACHE_TTL: 3600;
    readonly MAX_PROMPT_LENGTH: 2000;
    readonly MAX_SFX_PROMPT_LENGTH: 1000;
    readonly MIN_SFX_DURATION: 0.1;
    readonly MAX_SFX_DURATION: 30;
};
export declare const ELEVENLABS_CONSTANTS: {
    readonly BASE_URL: "https://api.elevenlabs.io";
    readonly API_VERSION: "v1";
    readonly MUSIC_MODEL: "music_v1";
    readonly DEFAULT_OUTPUT_FORMAT: "mp3_44100_128";
    readonly MIN_MUSIC_LENGTH_MS: 10000;
    readonly MAX_MUSIC_LENGTH_MS: 300000;
    readonly CREDITS_PER_SFX_SECOND: 40;
};
export declare const HTTP_STATUS: {
    readonly OK: 200;
    readonly CREATED: 201;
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
    readonly MESSAGE: "Too many requests from this IP, please try again later.";
};
export declare const LOG_LEVELS: {
    readonly ERROR: "error";
    readonly WARN: "warn";
    readonly INFO: "info";
    readonly DEBUG: "debug";
};
export declare const TOOL_NAMES: {
    readonly COMPOSE_MUSIC: "compose_music";
    readonly EDIT_MUSIC_SECTION: "edit_music_section";
    readonly GENERATE_SFX: "generate_sfx";
    readonly MIXDOWN: "mixdown";
    readonly MANAGE_SESSION: "manage_session";
};
export declare const AUDIO_FORMATS: {
    readonly MP3: "mp3";
    readonly WAV: "wav";
};
export declare const SESSION_STATES: {
    readonly ACTIVE: "active";
    readonly ENDED: "ended";
    readonly ERROR: "error";
};
export declare const SECURITY: {
    readonly BCRYPT_ROUNDS: 12;
    readonly JWT_ALGORITHM: "HS256";
    readonly CSRF_TOKEN_LENGTH: 32;
    readonly SESSION_COOKIE_NAME: "djbuddy_session";
};
export declare const CORS_CONFIG: {
    readonly CREDENTIALS: true;
    readonly METHODS: readonly ["GET", "POST", "PUT", "DELETE", "OPTIONS"];
    readonly ALLOWED_HEADERS: readonly ["Origin", "X-Requested-With", "Content-Type", "Accept", "Authorization", "X-API-Key"];
};
