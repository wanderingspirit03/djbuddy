"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AudioDeviceSchema = exports.ConversationSessionConfigSchema = exports.TeachingContextSchema = exports.TeachingStep = exports.SpeechQueueItemSchema = exports.ConversationEvent = exports.ConversationStatus = exports.ConversationTokenSchema = void 0;
const zod_1 = require("zod");
// Conversation Token Schema
exports.ConversationTokenSchema = zod_1.z.object({
    token: zod_1.z.string(),
    conversationId: zod_1.z.string().optional(),
    agentId: zod_1.z.string().optional(),
    participantName: zod_1.z.string().optional(),
    expiresAt: zod_1.z.number().optional(),
});
// Conversation Status
var ConversationStatus;
(function (ConversationStatus) {
    ConversationStatus["IDLE"] = "idle";
    ConversationStatus["CONNECTING"] = "connecting";
    ConversationStatus["CONNECTED"] = "connected";
    ConversationStatus["SPEAKING"] = "speaking";
    ConversationStatus["LISTENING"] = "listening";
    ConversationStatus["PROCESSING"] = "processing";
    ConversationStatus["ERROR"] = "error";
    ConversationStatus["DISCONNECTED"] = "disconnected";
})(ConversationStatus || (exports.ConversationStatus = ConversationStatus = {}));
// Conversation Events
var ConversationEvent;
(function (ConversationEvent) {
    ConversationEvent["SESSION_START"] = "session_start";
    ConversationEvent["SESSION_END"] = "session_end";
    ConversationEvent["USER_TRANSCRIPT"] = "user_transcript";
    ConversationEvent["AGENT_RESPONSE"] = "agent_response";
    ConversationEvent["AUDIO_CHUNK"] = "audio_chunk";
    ConversationEvent["INTERRUPTION"] = "interruption";
    ConversationEvent["ERROR"] = "error";
    ConversationEvent["STATUS_CHANGE"] = "status_change";
})(ConversationEvent || (exports.ConversationEvent = ConversationEvent = {}));
// Speech Queue Item
exports.SpeechQueueItemSchema = zod_1.z.object({
    id: zod_1.z.string(),
    text: zod_1.z.string(),
    priority: zod_1.z.enum(['low', 'normal', 'high']).default('normal'),
    scheduledBar: zod_1.z.number().optional(),
    afterAudioComplete: zod_1.z.boolean().default(false),
    bargeInPrevention: zod_1.z.boolean().default(false),
    educationalContext: zod_1.z.object({
        isEducational: zod_1.z.boolean().default(false),
        topic: zod_1.z.string().optional(),
        step: zod_1.z.number().optional(),
    }).optional(),
});
// Teaching Step
var TeachingStep;
(function (TeachingStep) {
    TeachingStep["DRUMS"] = "drums";
    TeachingStep["BASS"] = "bass";
    TeachingStep["MELODY"] = "melody";
    TeachingStep["RISER"] = "riser";
    TeachingStep["ENERGY_TWEAK"] = "energy_tweak";
})(TeachingStep || (exports.TeachingStep = TeachingStep = {}));
// Teaching Context
exports.TeachingContextSchema = zod_1.z.object({
    currentStep: zod_1.z.nativeEnum(TeachingStep),
    stepProgress: zod_1.z.number().min(0).max(1),
    userChoices: zod_1.z.record(zod_1.z.string(), zod_1.z.any()).optional(),
    nextPrompts: zod_1.z.array(zod_1.z.string()).optional(),
    educationalTips: zod_1.z.array(zod_1.z.string()).optional(),
});
// Conversation Session Config
exports.ConversationSessionConfigSchema = zod_1.z.object({
    enableWebRTC: zod_1.z.boolean().default(true),
    enableBeginnerMode: zod_1.z.boolean().default(false),
    enableBargeInPrevention: zod_1.z.boolean().default(true),
    audioDeviceId: zod_1.z.string().optional(),
    microphoneDeviceId: zod_1.z.string().optional(),
    teachingMode: zod_1.z.boolean().default(true),
});
// Device Information
exports.AudioDeviceSchema = zod_1.z.object({
    deviceId: zod_1.z.string(),
    label: zod_1.z.string(),
    kind: zod_1.z.enum(['audioinput', 'audiooutput']),
    isDefault: zod_1.z.boolean().default(false),
});
