import { z } from 'zod';
export declare const ConversationTokenSchema: z.ZodObject<{
    token: z.ZodString;
    conversationId: z.ZodOptional<z.ZodString>;
    agentId: z.ZodOptional<z.ZodString>;
    participantName: z.ZodOptional<z.ZodString>;
    expiresAt: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    token: string;
    conversationId?: string | undefined;
    agentId?: string | undefined;
    participantName?: string | undefined;
    expiresAt?: number | undefined;
}, {
    token: string;
    conversationId?: string | undefined;
    agentId?: string | undefined;
    participantName?: string | undefined;
    expiresAt?: number | undefined;
}>;
export type ConversationToken = z.infer<typeof ConversationTokenSchema>;
export declare enum ConversationStatus {
    IDLE = "idle",
    CONNECTING = "connecting",
    CONNECTED = "connected",
    SPEAKING = "speaking",
    LISTENING = "listening",
    PROCESSING = "processing",
    ERROR = "error",
    DISCONNECTED = "disconnected"
}
export declare enum ConversationEvent {
    SESSION_START = "session_start",
    SESSION_END = "session_end",
    USER_TRANSCRIPT = "user_transcript",
    AGENT_RESPONSE = "agent_response",
    AUDIO_CHUNK = "audio_chunk",
    INTERRUPTION = "interruption",
    ERROR = "error",
    STATUS_CHANGE = "status_change"
}
export declare const SpeechQueueItemSchema: z.ZodObject<{
    id: z.ZodString;
    text: z.ZodString;
    priority: z.ZodDefault<z.ZodEnum<["low", "normal", "high"]>>;
    scheduledBar: z.ZodOptional<z.ZodNumber>;
    afterAudioComplete: z.ZodDefault<z.ZodBoolean>;
    bargeInPrevention: z.ZodDefault<z.ZodBoolean>;
    educationalContext: z.ZodOptional<z.ZodObject<{
        isEducational: z.ZodDefault<z.ZodBoolean>;
        topic: z.ZodOptional<z.ZodString>;
        step: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        isEducational: boolean;
        topic?: string | undefined;
        step?: number | undefined;
    }, {
        isEducational?: boolean | undefined;
        topic?: string | undefined;
        step?: number | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    text: string;
    priority: "low" | "normal" | "high";
    afterAudioComplete: boolean;
    bargeInPrevention: boolean;
    scheduledBar?: number | undefined;
    educationalContext?: {
        isEducational: boolean;
        topic?: string | undefined;
        step?: number | undefined;
    } | undefined;
}, {
    id: string;
    text: string;
    priority?: "low" | "normal" | "high" | undefined;
    scheduledBar?: number | undefined;
    afterAudioComplete?: boolean | undefined;
    bargeInPrevention?: boolean | undefined;
    educationalContext?: {
        isEducational?: boolean | undefined;
        topic?: string | undefined;
        step?: number | undefined;
    } | undefined;
}>;
export type SpeechQueueItem = z.infer<typeof SpeechQueueItemSchema>;
export declare enum TeachingStep {
    DRUMS = "drums",
    BASS = "bass",
    MELODY = "melody",
    RISER = "riser",
    ENERGY_TWEAK = "energy_tweak"
}
export declare const TeachingContextSchema: z.ZodObject<{
    currentStep: z.ZodNativeEnum<typeof TeachingStep>;
    stepProgress: z.ZodNumber;
    userChoices: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    nextPrompts: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    educationalTips: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    currentStep: TeachingStep;
    stepProgress: number;
    userChoices?: Record<string, any> | undefined;
    nextPrompts?: string[] | undefined;
    educationalTips?: string[] | undefined;
}, {
    currentStep: TeachingStep;
    stepProgress: number;
    userChoices?: Record<string, any> | undefined;
    nextPrompts?: string[] | undefined;
    educationalTips?: string[] | undefined;
}>;
export type TeachingContext = z.infer<typeof TeachingContextSchema>;
export declare const ConversationSessionConfigSchema: z.ZodObject<{
    enableWebRTC: z.ZodDefault<z.ZodBoolean>;
    enableBeginnerMode: z.ZodDefault<z.ZodBoolean>;
    enableBargeInPrevention: z.ZodDefault<z.ZodBoolean>;
    audioDeviceId: z.ZodOptional<z.ZodString>;
    microphoneDeviceId: z.ZodOptional<z.ZodString>;
    teachingMode: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    enableWebRTC: boolean;
    enableBeginnerMode: boolean;
    enableBargeInPrevention: boolean;
    teachingMode: boolean;
    audioDeviceId?: string | undefined;
    microphoneDeviceId?: string | undefined;
}, {
    enableWebRTC?: boolean | undefined;
    enableBeginnerMode?: boolean | undefined;
    enableBargeInPrevention?: boolean | undefined;
    audioDeviceId?: string | undefined;
    microphoneDeviceId?: string | undefined;
    teachingMode?: boolean | undefined;
}>;
export type ConversationSessionConfig = z.infer<typeof ConversationSessionConfigSchema>;
export declare const AudioDeviceSchema: z.ZodObject<{
    deviceId: z.ZodString;
    label: z.ZodString;
    kind: z.ZodEnum<["audioinput", "audiooutput"]>;
    isDefault: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    deviceId: string;
    label: string;
    kind: "audioinput" | "audiooutput";
    isDefault: boolean;
}, {
    deviceId: string;
    label: string;
    kind: "audioinput" | "audiooutput";
    isDefault?: boolean | undefined;
}>;
export type AudioDevice = z.infer<typeof AudioDeviceSchema>;
