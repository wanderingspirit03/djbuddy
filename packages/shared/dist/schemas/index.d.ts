import { z } from 'zod';
export declare const AudioSlotSchema: z.ZodEnum<["drums", "bass", "melody", "sfx"]>;
export declare const AudioTrackMetaSchema: z.ZodObject<{
    duration: z.ZodNumber;
    bpm: z.ZodNumber;
    key: z.ZodString;
    bars: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    duration: number;
    bpm: number;
    key: string;
    bars: number;
}, {
    duration: number;
    bpm: number;
    key: string;
    bars: number;
}>;
export declare const AudioTrackSchema: z.ZodObject<{
    id: z.ZodString;
    url: z.ZodString;
    meta: z.ZodObject<{
        duration: z.ZodNumber;
        bpm: z.ZodNumber;
        key: z.ZodString;
        bars: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        duration: number;
        bpm: number;
        key: string;
        bars: number;
    }, {
        duration: number;
        bpm: number;
        key: string;
        bars: number;
    }>;
    slot: z.ZodEnum<["drums", "bass", "melody", "sfx"]>;
}, "strip", z.ZodTypeAny, {
    id: string;
    slot: "drums" | "bass" | "melody" | "sfx";
    url: string;
    meta: {
        duration: number;
        bpm: number;
        key: string;
        bars: number;
    };
}, {
    id: string;
    slot: "drums" | "bass" | "melody" | "sfx";
    url: string;
    meta: {
        duration: number;
        bpm: number;
        key: string;
        bars: number;
    };
}>;
export declare const ComposeMusicParamsSchema: z.ZodObject<{
    prompt: z.ZodString;
    mood: z.ZodOptional<z.ZodString>;
    bpm: z.ZodOptional<z.ZodNumber>;
    key: z.ZodOptional<z.ZodString>;
    bars: z.ZodDefault<z.ZodNumber>;
    seed: z.ZodOptional<z.ZodNumber>;
    vocals: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    bars: number;
    prompt: string;
    vocals: boolean;
    bpm?: number | undefined;
    key?: string | undefined;
    seed?: number | undefined;
    mood?: string | undefined;
}, {
    prompt: string;
    bpm?: number | undefined;
    key?: string | undefined;
    bars?: number | undefined;
    seed?: number | undefined;
    mood?: string | undefined;
    vocals?: boolean | undefined;
}>;
export declare const ComposeMusicResponseSchema: z.ZodObject<{
    trackId: z.ZodString;
    streamUrl: z.ZodString;
    meta: z.ZodObject<{
        duration: z.ZodNumber;
        bpm: z.ZodNumber;
        key: z.ZodString;
        bars: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        duration: number;
        bpm: number;
        key: string;
        bars: number;
    }, {
        duration: number;
        bpm: number;
        key: string;
        bars: number;
    }>;
}, "strip", z.ZodTypeAny, {
    trackId: string;
    streamUrl: string;
    meta: {
        duration: number;
        bpm: number;
        key: string;
        bars: number;
    };
}, {
    trackId: string;
    streamUrl: string;
    meta: {
        duration: number;
        bpm: number;
        key: string;
        bars: number;
    };
}>;
export declare const EditMusicSectionParamsSchema: z.ZodObject<{
    trackId: z.ZodString;
    bars: z.ZodObject<{
        from: z.ZodNumber;
        to: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        from: number;
        to: number;
    }, {
        from: number;
        to: number;
    }>;
    action: z.ZodString;
    instrument: z.ZodOptional<z.ZodString>;
    intensity: z.ZodOptional<z.ZodNumber>;
    melody: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    bars: {
        from: number;
        to: number;
    };
    trackId: string;
    action: string;
    melody?: string | undefined;
    intensity?: number | undefined;
    instrument?: string | undefined;
}, {
    bars: {
        from: number;
        to: number;
    };
    trackId: string;
    action: string;
    melody?: string | undefined;
    intensity?: number | undefined;
    instrument?: string | undefined;
}>;
export declare const EditMusicSectionResponseSchema: z.ZodObject<{
    sectionUrl: z.ZodString;
    trackId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    trackId: string;
    sectionUrl: string;
}, {
    trackId: string;
    sectionUrl: string;
}>;
export declare const GenerateSfxParamsSchema: z.ZodObject<{
    prompt: z.ZodString;
    seconds: z.ZodOptional<z.ZodNumber>;
    style: z.ZodOptional<z.ZodString>;
    complexity: z.ZodOptional<z.ZodString>;
    loop: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    prompt: string;
    loop: boolean;
    style?: string | undefined;
    seconds?: number | undefined;
    complexity?: string | undefined;
}, {
    prompt: string;
    style?: string | undefined;
    seconds?: number | undefined;
    complexity?: string | undefined;
    loop?: boolean | undefined;
}>;
export declare const GenerateSfxResponseSchema: z.ZodObject<{
    sfxId: z.ZodString;
    url: z.ZodString;
    duration: z.ZodNumber;
    loop: z.ZodBoolean;
}, "strip", z.ZodTypeAny, {
    url: string;
    duration: number;
    loop: boolean;
    sfxId: string;
}, {
    url: string;
    duration: number;
    loop: boolean;
    sfxId: string;
}>;
export declare const MixdownParamsSchema: z.ZodObject<{
    trackId: z.ZodString;
    stems: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    format: z.ZodDefault<z.ZodEnum<["wav", "mp3"]>>;
}, "strip", z.ZodTypeAny, {
    trackId: string;
    format: "wav" | "mp3";
    stems?: string[] | undefined;
}, {
    trackId: string;
    stems?: string[] | undefined;
    format?: "wav" | "mp3" | undefined;
}>;
export declare const MixdownResponseSchema: z.ZodObject<{
    downloadUrl: z.ZodString;
    format: z.ZodString;
    duration: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    duration: number;
    format: string;
    downloadUrl: string;
}, {
    duration: number;
    format: string;
    downloadUrl: string;
}>;
export declare const ManageSessionParamsSchema: z.ZodObject<{
    action: z.ZodEnum<["start", "end", "status"]>;
    agentId: z.ZodOptional<z.ZodString>;
    participantName: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    action: "status" | "start" | "end";
    agentId?: string | undefined;
    participantName?: string | undefined;
}, {
    action: "status" | "start" | "end";
    agentId?: string | undefined;
    participantName?: string | undefined;
}>;
export declare const ManageSessionResponseSchema: z.ZodObject<{
    conversationId: z.ZodOptional<z.ZodString>;
    token: z.ZodOptional<z.ZodString>;
    status: z.ZodEnum<["active", "ended", "error"]>;
}, "strip", z.ZodTypeAny, {
    status: "error" | "active" | "ended";
    token?: string | undefined;
    conversationId?: string | undefined;
}, {
    status: "error" | "active" | "ended";
    token?: string | undefined;
    conversationId?: string | undefined;
}>;
export declare const ConversationTokenSchema: z.ZodObject<{
    token: z.ZodString;
    expiresAt: z.ZodString;
    conversationId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    token: string;
    conversationId: string;
    expiresAt: string;
}, {
    token: string;
    conversationId: string;
    expiresAt: string;
}>;
export declare const ConversationStatusSchema: z.ZodObject<{
    status: z.ZodEnum<["active", "ended", "error"]>;
    conversationId: z.ZodString;
    participantName: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status: "error" | "active" | "ended";
    conversationId: string;
    participantName?: string | undefined;
}, {
    status: "error" | "active" | "ended";
    conversationId: string;
    participantName?: string | undefined;
}>;
export declare const AudioEngineConfigSchema: z.ZodObject<{
    crossfadeDuration: z.ZodDefault<z.ZodNumber>;
    bufferSize: z.ZodDefault<z.ZodNumber>;
    sampleRate: z.ZodDefault<z.ZodNumber>;
    lookaheadBars: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    crossfadeDuration: number;
    sampleRate: number;
    bufferSize: number;
    lookaheadBars: number;
}, {
    crossfadeDuration?: number | undefined;
    sampleRate?: number | undefined;
    bufferSize?: number | undefined;
    lookaheadBars?: number | undefined;
}>;
export declare const AppConfigSchema: z.ZodObject<{
    audio: z.ZodObject<{
        crossfadeDuration: z.ZodDefault<z.ZodNumber>;
        bufferSize: z.ZodDefault<z.ZodNumber>;
        sampleRate: z.ZodDefault<z.ZodNumber>;
        lookaheadBars: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        crossfadeDuration: number;
        sampleRate: number;
        bufferSize: number;
        lookaheadBars: number;
    }, {
        crossfadeDuration?: number | undefined;
        sampleRate?: number | undefined;
        bufferSize?: number | undefined;
        lookaheadBars?: number | undefined;
    }>;
    api: z.ZodObject<{
        baseUrl: z.ZodString;
        timeout: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        baseUrl: string;
        timeout: number;
    }, {
        baseUrl: string;
        timeout?: number | undefined;
    }>;
    features: z.ZodObject<{
        beginnerMode: z.ZodDefault<z.ZodBoolean>;
        voiceGuidance: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        beginnerMode: boolean;
        voiceGuidance: boolean;
    }, {
        beginnerMode?: boolean | undefined;
        voiceGuidance?: boolean | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    audio: {
        crossfadeDuration: number;
        sampleRate: number;
        bufferSize: number;
        lookaheadBars: number;
    };
    api: {
        baseUrl: string;
        timeout: number;
    };
    features: {
        beginnerMode: boolean;
        voiceGuidance: boolean;
    };
}, {
    audio: {
        crossfadeDuration?: number | undefined;
        sampleRate?: number | undefined;
        bufferSize?: number | undefined;
        lookaheadBars?: number | undefined;
    };
    api: {
        baseUrl: string;
        timeout?: number | undefined;
    };
    features: {
        beginnerMode?: boolean | undefined;
        voiceGuidance?: boolean | undefined;
    };
}>;
export declare const APIErrorSchema: z.ZodObject<{
    code: z.ZodString;
    message: z.ZodString;
    details: z.ZodOptional<z.ZodAny>;
}, "strip", z.ZodTypeAny, {
    code: string;
    message: string;
    details?: any;
}, {
    code: string;
    message: string;
    details?: any;
}>;
export declare const CompositionRecipeSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    prompt: z.ZodString;
    params: z.ZodObject<{
        prompt: z.ZodString;
        mood: z.ZodOptional<z.ZodString>;
        bpm: z.ZodOptional<z.ZodNumber>;
        key: z.ZodOptional<z.ZodString>;
        bars: z.ZodDefault<z.ZodNumber>;
        seed: z.ZodOptional<z.ZodNumber>;
        vocals: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        bars: number;
        prompt: string;
        vocals: boolean;
        bpm?: number | undefined;
        key?: string | undefined;
        seed?: number | undefined;
        mood?: string | undefined;
    }, {
        prompt: string;
        bpm?: number | undefined;
        key?: string | undefined;
        bars?: number | undefined;
        seed?: number | undefined;
        mood?: string | undefined;
        vocals?: boolean | undefined;
    }>;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
    params: {
        bars: number;
        prompt: string;
        vocals: boolean;
        bpm?: number | undefined;
        key?: string | undefined;
        seed?: number | undefined;
        mood?: string | undefined;
    };
    prompt: string;
    name: string;
    createdAt: string;
    updatedAt: string;
    description?: string | undefined;
}, {
    id: string;
    params: {
        prompt: string;
        bpm?: number | undefined;
        key?: string | undefined;
        bars?: number | undefined;
        seed?: number | undefined;
        mood?: string | undefined;
        vocals?: boolean | undefined;
    };
    prompt: string;
    name: string;
    createdAt: string;
    updatedAt: string;
    description?: string | undefined;
}>;
export declare const ActionHistorySchema: z.ZodObject<{
    id: z.ZodString;
    type: z.ZodEnum<["compose", "edit", "sfx", "mixdown"]>;
    params: z.ZodAny;
    result: z.ZodAny;
    timestamp: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
    type: "sfx" | "mixdown" | "compose" | "edit";
    timestamp: string;
    params?: any;
    result?: any;
}, {
    id: string;
    type: "sfx" | "mixdown" | "compose" | "edit";
    timestamp: string;
    params?: any;
    result?: any;
}>;
export declare const validateComposeMusicParams: (data: unknown) => {
    bars: number;
    prompt: string;
    vocals: boolean;
    bpm?: number | undefined;
    key?: string | undefined;
    seed?: number | undefined;
    mood?: string | undefined;
};
export declare const validateGenerateSfxParams: (data: unknown) => {
    prompt: string;
    loop: boolean;
    style?: string | undefined;
    seconds?: number | undefined;
    complexity?: string | undefined;
};
export declare const validateEditMusicSectionParams: (data: unknown) => {
    bars: {
        from: number;
        to: number;
    };
    trackId: string;
    action: string;
    melody?: string | undefined;
    intensity?: number | undefined;
    instrument?: string | undefined;
};
export declare const validateMixdownParams: (data: unknown) => {
    trackId: string;
    format: "wav" | "mp3";
    stems?: string[] | undefined;
};
export declare const validateManageSessionParams: (data: unknown) => {
    action: "status" | "start" | "end";
    agentId?: string | undefined;
    participantName?: string | undefined;
};
export declare const validateAudioEngineConfig: (data: unknown) => {
    crossfadeDuration: number;
    sampleRate: number;
    bufferSize: number;
    lookaheadBars: number;
};
export declare const validateAppConfig: (data: unknown) => {
    audio: {
        crossfadeDuration: number;
        sampleRate: number;
        bufferSize: number;
        lookaheadBars: number;
    };
    api: {
        baseUrl: string;
        timeout: number;
    };
    features: {
        beginnerMode: boolean;
        voiceGuidance: boolean;
    };
};
