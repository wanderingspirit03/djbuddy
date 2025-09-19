"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateAppConfig = exports.validateAudioEngineConfig = exports.validateManageSessionParams = exports.validateMixdownParams = exports.validateEditMusicSectionParams = exports.validateGenerateSfxParams = exports.validateComposeMusicParams = exports.ActionHistorySchema = exports.CompositionRecipeSchema = exports.APIErrorSchema = exports.AppConfigSchema = exports.AudioEngineConfigSchema = exports.ConversationStatusSchema = exports.ConversationTokenSchema = exports.ManageSessionResponseSchema = exports.ManageSessionParamsSchema = exports.MixdownResponseSchema = exports.MixdownParamsSchema = exports.GenerateSfxResponseSchema = exports.GenerateSfxParamsSchema = exports.EditMusicSectionResponseSchema = exports.EditMusicSectionParamsSchema = exports.ComposeMusicResponseSchema = exports.ComposeMusicParamsSchema = exports.AudioTrackSchema = exports.AudioTrackMetaSchema = exports.AudioSlotSchema = void 0;
const zod_1 = require("zod");
// Audio Engine Schemas
exports.AudioSlotSchema = zod_1.z.enum(['drums', 'bass', 'melody', 'sfx']);
exports.AudioTrackMetaSchema = zod_1.z.object({
    duration: zod_1.z.number().positive(),
    bpm: zod_1.z.number().min(60).max(200),
    key: zod_1.z.string(),
    bars: zod_1.z.number().int().positive(),
});
exports.AudioTrackSchema = zod_1.z.object({
    id: zod_1.z.string(),
    url: zod_1.z.string().url(),
    meta: exports.AudioTrackMetaSchema,
    slot: exports.AudioSlotSchema,
});
// MCP Tool Schemas
exports.ComposeMusicParamsSchema = zod_1.z.object({
    prompt: zod_1.z.string().min(1).max(2000),
    mood: zod_1.z.string().optional(),
    bpm: zod_1.z.number().min(60).max(200).optional(),
    key: zod_1.z.string().optional(),
    bars: zod_1.z.number().int().min(4).max(32).default(8),
    seed: zod_1.z.number().int().optional(),
    vocals: zod_1.z.boolean().default(false),
});
exports.ComposeMusicResponseSchema = zod_1.z.object({
    trackId: zod_1.z.string(),
    streamUrl: zod_1.z.string().url(),
    meta: exports.AudioTrackMetaSchema,
});
exports.EditMusicSectionParamsSchema = zod_1.z.object({
    trackId: zod_1.z.string(),
    bars: zod_1.z.object({
        from: zod_1.z.number().int().min(0),
        to: zod_1.z.number().int().min(0),
    }),
    action: zod_1.z.string(),
    instrument: zod_1.z.string().optional(),
    intensity: zod_1.z.number().min(0).max(1).optional(),
    melody: zod_1.z.string().optional(),
});
exports.EditMusicSectionResponseSchema = zod_1.z.object({
    sectionUrl: zod_1.z.string().url(),
    trackId: zod_1.z.string(),
});
exports.GenerateSfxParamsSchema = zod_1.z.object({
    prompt: zod_1.z.string().min(1).max(1000),
    seconds: zod_1.z.number().min(0.1).max(30).optional(),
    style: zod_1.z.string().optional(),
    complexity: zod_1.z.string().optional(),
    loop: zod_1.z.boolean().default(false),
});
exports.GenerateSfxResponseSchema = zod_1.z.object({
    sfxId: zod_1.z.string(),
    url: zod_1.z.string().url(),
    duration: zod_1.z.number().positive(),
    loop: zod_1.z.boolean(),
});
exports.MixdownParamsSchema = zod_1.z.object({
    trackId: zod_1.z.string(),
    stems: zod_1.z.array(zod_1.z.string()).optional(),
    format: zod_1.z.enum(['wav', 'mp3']).default('wav'),
});
exports.MixdownResponseSchema = zod_1.z.object({
    downloadUrl: zod_1.z.string().url(),
    format: zod_1.z.string(),
    duration: zod_1.z.number().positive(),
});
exports.ManageSessionParamsSchema = zod_1.z.object({
    action: zod_1.z.enum(['start', 'end', 'status']),
    agentId: zod_1.z.string().optional(),
    participantName: zod_1.z.string().optional(),
});
exports.ManageSessionResponseSchema = zod_1.z.object({
    conversationId: zod_1.z.string().optional(),
    token: zod_1.z.string().optional(),
    status: zod_1.z.enum(['active', 'ended', 'error']),
});
// Conversation Schemas
exports.ConversationTokenSchema = zod_1.z.object({
    token: zod_1.z.string(),
    expiresAt: zod_1.z.string().datetime(),
    conversationId: zod_1.z.string(),
});
exports.ConversationStatusSchema = zod_1.z.object({
    status: zod_1.z.enum(['active', 'ended', 'error']),
    conversationId: zod_1.z.string(),
    participantName: zod_1.z.string().optional(),
});
// Configuration Schemas
exports.AudioEngineConfigSchema = zod_1.z.object({
    crossfadeDuration: zod_1.z.number().min(10).max(500).default(60),
    bufferSize: zod_1.z.number().int().positive().default(4096),
    sampleRate: zod_1.z.number().int().positive().default(44100),
    lookaheadBars: zod_1.z.number().int().min(1).max(8).default(2),
});
exports.AppConfigSchema = zod_1.z.object({
    audio: exports.AudioEngineConfigSchema,
    api: zod_1.z.object({
        baseUrl: zod_1.z.string().url(),
        timeout: zod_1.z.number().positive().default(30000),
    }),
    features: zod_1.z.object({
        beginnerMode: zod_1.z.boolean().default(true),
        voiceGuidance: zod_1.z.boolean().default(true),
    }),
});
// Error Schemas
exports.APIErrorSchema = zod_1.z.object({
    code: zod_1.z.string(),
    message: zod_1.z.string(),
    details: zod_1.z.any().optional(),
});
// Library Schemas
exports.CompositionRecipeSchema = zod_1.z.object({
    id: zod_1.z.string(),
    name: zod_1.z.string().min(1).max(100),
    description: zod_1.z.string().max(500).optional(),
    prompt: zod_1.z.string().min(1).max(2000),
    params: exports.ComposeMusicParamsSchema,
    createdAt: zod_1.z.string().datetime(),
    updatedAt: zod_1.z.string().datetime(),
});
exports.ActionHistorySchema = zod_1.z.object({
    id: zod_1.z.string(),
    type: zod_1.z.enum(['compose', 'edit', 'sfx', 'mixdown']),
    params: zod_1.z.any(),
    result: zod_1.z.any(),
    timestamp: zod_1.z.string().datetime(),
});
// Validation Helper Functions
const validateComposeMusicParams = (data) => exports.ComposeMusicParamsSchema.parse(data);
exports.validateComposeMusicParams = validateComposeMusicParams;
const validateGenerateSfxParams = (data) => exports.GenerateSfxParamsSchema.parse(data);
exports.validateGenerateSfxParams = validateGenerateSfxParams;
const validateEditMusicSectionParams = (data) => exports.EditMusicSectionParamsSchema.parse(data);
exports.validateEditMusicSectionParams = validateEditMusicSectionParams;
const validateMixdownParams = (data) => exports.MixdownParamsSchema.parse(data);
exports.validateMixdownParams = validateMixdownParams;
const validateManageSessionParams = (data) => exports.ManageSessionParamsSchema.parse(data);
exports.validateManageSessionParams = validateManageSessionParams;
const validateAudioEngineConfig = (data) => exports.AudioEngineConfigSchema.parse(data);
exports.validateAudioEngineConfig = validateAudioEngineConfig;
const validateAppConfig = (data) => exports.AppConfigSchema.parse(data);
exports.validateAppConfig = validateAppConfig;
