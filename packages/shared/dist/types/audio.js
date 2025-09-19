"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AudioBufferStateSchema = exports.CrossfadeConfigSchema = exports.AudioEngineStateSchema = exports.BarEventSchema = exports.AudioTrackSchema = exports.AudioSlot = void 0;
const zod_1 = require("zod");
// Audio Slot Types
var AudioSlot;
(function (AudioSlot) {
    AudioSlot["DRUMS"] = "drums";
    AudioSlot["BASS"] = "bass";
    AudioSlot["MELODY"] = "melody";
    AudioSlot["SFX"] = "sfx";
})(AudioSlot || (exports.AudioSlot = AudioSlot = {}));
// Audio Track Schema
exports.AudioTrackSchema = zod_1.z.object({
    id: zod_1.z.string(),
    slot: zod_1.z.nativeEnum(AudioSlot),
    url: zod_1.z.string(),
    duration: zod_1.z.number(),
    bpm: zod_1.z.number(),
    key: zod_1.z.string().optional(),
    bars: zod_1.z.number(),
    volume: zod_1.z.number().min(0).max(1).default(1),
    muted: zod_1.z.boolean().default(false),
    metadata: zod_1.z.object({
        title: zod_1.z.string().optional(),
        prompt: zod_1.z.string().optional(),
        seed: zod_1.z.number().optional(),
        generatedAt: zod_1.z.number().optional(),
    }).optional(),
});
// Bar Event Schema
exports.BarEventSchema = zod_1.z.object({
    type: zod_1.z.enum(['change', 'speech', 'effect']),
    targetBar: zod_1.z.number(),
    slot: zod_1.z.nativeEnum(AudioSlot).optional(),
    trackId: zod_1.z.string().optional(),
    speechText: zod_1.z.string().optional(),
    crossfadeDuration: zod_1.z.number().default(50), // milliseconds
    scheduled: zod_1.z.boolean().default(false),
});
// Audio Engine State
exports.AudioEngineStateSchema = zod_1.z.object({
    isPlaying: zod_1.z.boolean().default(false),
    currentBar: zod_1.z.number().default(0),
    totalBars: zod_1.z.number().default(8),
    bpm: zod_1.z.number().default(120),
    tracks: zod_1.z.record(zod_1.z.nativeEnum(AudioSlot), exports.AudioTrackSchema.optional()),
    scheduledEvents: zod_1.z.array(exports.BarEventSchema),
    masterVolume: zod_1.z.number().min(0).max(1).default(0.8),
});
// Crossfade Configuration
exports.CrossfadeConfigSchema = zod_1.z.object({
    enabled: zod_1.z.boolean().default(true),
    duration: zod_1.z.number().min(20).max(200).default(50), // milliseconds
    curve: zod_1.z.enum(['linear', 'exponential', 'logarithmic']).default('exponential'),
    barAlignment: zod_1.z.boolean().default(true),
});
// Audio Buffer State
exports.AudioBufferStateSchema = zod_1.z.object({
    isLoaded: zod_1.z.boolean(),
    isLoading: zod_1.z.boolean(),
    loadProgress: zod_1.z.number().min(0).max(1),
    error: zod_1.z.string().optional(),
    duration: zod_1.z.number().optional(),
    sampleRate: zod_1.z.number().optional(),
});
