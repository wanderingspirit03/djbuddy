"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.manageSessionSchema = exports.mixdownSchema = exports.generateSfxSchema = exports.ManageSessionResponseSchema = exports.ManageSessionParamsSchema = exports.MusicLibraryItemSchema = exports.MixdownResponseSchema = exports.MixdownParamsSchema = exports.GenerateSfxResponseSchema = exports.GenerateSfxParamsSchema = exports.EditMusicSectionResponseSchema = exports.EditMusicSectionParamsSchema = exports.ComposeMusicResponseSchema = exports.ComposeMusicParamsSchema = void 0;
const zod_1 = require("zod");
// Music Generation Parameters
exports.ComposeMusicParamsSchema = zod_1.z.object({
    prompt: zod_1.z.string().max(2000),
    mood: zod_1.z.string().optional(),
    bpm: zod_1.z.number().min(60).max(200).optional(),
    key: zod_1.z.string().optional(),
    bars: zod_1.z.number().min(4).max(32).default(8),
    seed: zod_1.z.number().optional(),
    vocals: zod_1.z.boolean().default(false),
    intensity: zod_1.z.number().min(0.1).max(1).default(0.7),
    style: zod_1.z.string().optional(),
});
// Music Generation Response
exports.ComposeMusicResponseSchema = zod_1.z.object({
    trackId: zod_1.z.string(),
    streamUrl: zod_1.z.string(),
    meta: zod_1.z.object({
        duration: zod_1.z.number(),
        bpm: zod_1.z.number(),
        key: zod_1.z.string().optional(),
        bars: zod_1.z.number(),
        mood: zod_1.z.string().optional(),
        style: zod_1.z.string().optional(),
    }),
    expiresAt: zod_1.z.number().optional(),
});
// Edit Music Section Parameters
exports.EditMusicSectionParamsSchema = zod_1.z.object({
    trackId: zod_1.z.string(),
    bars: zod_1.z.object({
        from: zod_1.z.number(),
        to: zod_1.z.number(),
    }),
    action: zod_1.z.string(),
    instrument: zod_1.z.string().optional(),
    intensity: zod_1.z.number().min(0.1).max(1).optional(),
    melody: zod_1.z.string().optional(),
    preserveStructure: zod_1.z.boolean().default(true),
});
// Edit Music Section Response
exports.EditMusicSectionResponseSchema = zod_1.z.object({
    sectionUrl: zod_1.z.string(),
    trackId: zod_1.z.string(),
    appliedChanges: zod_1.z.array(zod_1.z.string()),
    expiresAt: zod_1.z.number().optional(),
});
// Sound Effects Generation Parameters
exports.GenerateSfxParamsSchema = zod_1.z.object({
    prompt: zod_1.z.string().max(1000),
    seconds: zod_1.z.number().min(0.1).max(30).optional(),
    style: zod_1.z.string().optional(),
    complexity: zod_1.z.enum(['simple', 'medium', 'complex']).default('medium'),
    loop: zod_1.z.boolean().default(false),
    timing: zod_1.z.object({
        targetBar: zod_1.z.number().optional(),
        fadeIn: zod_1.z.number().default(0),
        fadeOut: zod_1.z.number().default(0),
    }).optional(),
});
// Sound Effects Generation Response
exports.GenerateSfxResponseSchema = zod_1.z.object({
    sfxId: zod_1.z.string(),
    url: zod_1.z.string(),
    duration: zod_1.z.number(),
    loop: zod_1.z.boolean(),
    metadata: zod_1.z.object({
        prompt: zod_1.z.string(),
        style: zod_1.z.string().optional(),
        complexity: zod_1.z.string(),
    }),
    expiresAt: zod_1.z.number().optional(),
});
// Mixdown Parameters
exports.MixdownParamsSchema = zod_1.z.object({
    trackId: zod_1.z.string(),
    stems: zod_1.z.array(zod_1.z.string()).optional(),
    format: zod_1.z.enum(['wav', 'mp3']).default('wav'),
    quality: zod_1.z.enum(['low', 'medium', 'high']).default('high'),
    normalize: zod_1.z.boolean().default(true),
});
// Mixdown Response
exports.MixdownResponseSchema = zod_1.z.object({
    downloadUrl: zod_1.z.string(),
    format: zod_1.z.string(),
    duration: zod_1.z.number(),
    fileSize: zod_1.z.number(),
    expiresAt: zod_1.z.number(),
});
// Music Library Item
exports.MusicLibraryItemSchema = zod_1.z.object({
    id: zod_1.z.string(),
    title: zod_1.z.string(),
    tracks: zod_1.z.array(zod_1.z.object({
        slot: zod_1.z.string(),
        trackId: zod_1.z.string(),
        prompt: zod_1.z.string(),
        metadata: zod_1.z.record(zod_1.z.any()),
    })),
    composition: zod_1.z.object({
        bpm: zod_1.z.number(),
        key: zod_1.z.string().optional(),
        mood: zod_1.z.string().optional(),
        style: zod_1.z.string().optional(),
        bars: zod_1.z.number(),
    }),
    createdAt: zod_1.z.number(),
    updatedAt: zod_1.z.number(),
    tags: zod_1.z.array(zod_1.z.string()).optional(),
});
// Session Management Types (for compatibility)
exports.ManageSessionParamsSchema = zod_1.z.object({
    action: zod_1.z.enum(['start', 'end', 'status']),
    agentId: zod_1.z.string().optional(),
    participantName: zod_1.z.string().optional(),
});
exports.ManageSessionResponseSchema = zod_1.z.object({
    success: zod_1.z.boolean(),
    conversationId: zod_1.z.string().optional(),
    token: zod_1.z.string().optional(),
    status: zod_1.z.string(),
    meta: zod_1.z.record(zod_1.z.any()).optional(),
    timestamp: zod_1.z.string(),
});
// Schema aliases for backward compatibility
exports.generateSfxSchema = exports.GenerateSfxParamsSchema;
exports.mixdownSchema = exports.MixdownParamsSchema;
exports.manageSessionSchema = exports.ManageSessionParamsSchema;
