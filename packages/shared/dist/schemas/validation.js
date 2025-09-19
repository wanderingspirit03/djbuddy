"use strict";
/**
 * Validation Schemas for DJ Buddy
 * Zod schemas for request validation
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.nonEmptyStringSchema = exports.positiveNumberSchema = exports.urlSchema = exports.idSchema = exports.envSchema = exports.conversationTokenSchema = exports.manageSessionSchema = exports.mixdownSchema = exports.generateSfxSchema = exports.editMusicSectionSchema = exports.composeMusicSchema = void 0;
const zod_1 = require("zod");
// MCP Tool Validation Schemas
exports.composeMusicSchema = zod_1.z.object({
    prompt: zod_1.z.string().min(1).max(2000),
    mood: zod_1.z.string().optional(),
    bpm: zod_1.z.number().min(60).max(200).optional(),
    key: zod_1.z.string().optional(),
    bars: zod_1.z.number().min(4).max(32).default(8),
    seed: zod_1.z.number().optional(),
    vocals: zod_1.z.boolean().default(false)
});
exports.editMusicSectionSchema = zod_1.z.object({
    trackId: zod_1.z.string().min(1),
    bars: zod_1.z.object({
        from: zod_1.z.number().min(1),
        to: zod_1.z.number().min(1)
    }).refine(data => data.to > data.from, {
        message: "End bar must be greater than start bar"
    }),
    action: zod_1.z.string().min(1),
    instrument: zod_1.z.string().optional(),
    intensity: zod_1.z.number().min(0).max(1).optional(),
    melody: zod_1.z.string().optional()
});
exports.generateSfxSchema = zod_1.z.object({
    prompt: zod_1.z.string().min(1).max(1000),
    seconds: zod_1.z.number().min(0.1).max(30).optional(),
    style: zod_1.z.string().optional(),
    complexity: zod_1.z.string().optional(),
    loop: zod_1.z.boolean().default(false)
});
exports.mixdownSchema = zod_1.z.object({
    trackId: zod_1.z.string().min(1),
    stems: zod_1.z.array(zod_1.z.string()).optional(),
    format: zod_1.z.enum(['wav', 'mp3']).default('wav')
});
exports.manageSessionSchema = zod_1.z.object({
    action: zod_1.z.enum(['start', 'end', 'status']),
    agentId: zod_1.z.string().optional(),
    participantName: zod_1.z.string().optional()
});
// API Request Schemas
exports.conversationTokenSchema = zod_1.z.object({
    agentId: zod_1.z.string().min(1),
    participantName: zod_1.z.string().optional()
});
// Environment Variables Schema
exports.envSchema = zod_1.z.object({
    ELEVENLABS_API_KEY: zod_1.z.string().min(1),
    NODE_ENV: zod_1.z.enum(['development', 'production', 'test']).default('development'),
    PORT: zod_1.z.string().transform(val => parseInt(val, 10)).default('3001'),
    HOST: zod_1.z.string().default('localhost'),
    JWT_SECRET: zod_1.z.string().min(32),
    API_RATE_LIMIT_WINDOW_MS: zod_1.z.string().transform(val => parseInt(val, 10)).default('900000'),
    API_RATE_LIMIT_MAX_REQUESTS: zod_1.z.string().transform(val => parseInt(val, 10)).default('100'),
    LOG_LEVEL: zod_1.z.enum(['error', 'warn', 'info', 'debug']).default('info'),
    ELEVENLABS_BASE_URL: zod_1.z.string().url().default('https://api.elevenlabs.io'),
    CACHE_TTL_SECONDS: zod_1.z.string().transform(val => parseInt(val, 10)).default('3600'),
    TOKEN_TTL_SECONDS: zod_1.z.string().transform(val => parseInt(val, 10)).default('7200'),
    ALLOWED_ORIGINS: zod_1.z.string().default('http://localhost:3000,http://localhost:3001')
});
// Common field validations
exports.idSchema = zod_1.z.string().min(1);
exports.urlSchema = zod_1.z.string().url();
exports.positiveNumberSchema = zod_1.z.number().positive();
exports.nonEmptyStringSchema = zod_1.z.string().min(1);
