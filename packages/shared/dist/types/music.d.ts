import { z } from 'zod';
export declare const ComposeMusicParamsSchema: z.ZodObject<{
    prompt: z.ZodString;
    mood: z.ZodOptional<z.ZodString>;
    bpm: z.ZodOptional<z.ZodNumber>;
    key: z.ZodOptional<z.ZodString>;
    bars: z.ZodDefault<z.ZodNumber>;
    seed: z.ZodOptional<z.ZodNumber>;
    vocals: z.ZodDefault<z.ZodBoolean>;
    intensity: z.ZodDefault<z.ZodNumber>;
    style: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    bars: number;
    prompt: string;
    vocals: boolean;
    intensity: number;
    bpm?: number | undefined;
    key?: string | undefined;
    seed?: number | undefined;
    mood?: string | undefined;
    style?: string | undefined;
}, {
    prompt: string;
    bpm?: number | undefined;
    key?: string | undefined;
    bars?: number | undefined;
    seed?: number | undefined;
    mood?: string | undefined;
    vocals?: boolean | undefined;
    intensity?: number | undefined;
    style?: string | undefined;
}>;
export type ComposeMusicParams = z.infer<typeof ComposeMusicParamsSchema>;
export declare const ComposeMusicResponseSchema: z.ZodObject<{
    trackId: z.ZodString;
    streamUrl: z.ZodString;
    meta: z.ZodObject<{
        duration: z.ZodNumber;
        bpm: z.ZodNumber;
        key: z.ZodOptional<z.ZodString>;
        bars: z.ZodNumber;
        mood: z.ZodOptional<z.ZodString>;
        style: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        duration: number;
        bpm: number;
        bars: number;
        key?: string | undefined;
        mood?: string | undefined;
        style?: string | undefined;
    }, {
        duration: number;
        bpm: number;
        bars: number;
        key?: string | undefined;
        mood?: string | undefined;
        style?: string | undefined;
    }>;
    expiresAt: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    trackId: string;
    streamUrl: string;
    meta: {
        duration: number;
        bpm: number;
        bars: number;
        key?: string | undefined;
        mood?: string | undefined;
        style?: string | undefined;
    };
    expiresAt?: number | undefined;
}, {
    trackId: string;
    streamUrl: string;
    meta: {
        duration: number;
        bpm: number;
        bars: number;
        key?: string | undefined;
        mood?: string | undefined;
        style?: string | undefined;
    };
    expiresAt?: number | undefined;
}>;
export type ComposeMusicResponse = z.infer<typeof ComposeMusicResponseSchema>;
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
    preserveStructure: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    bars: {
        from: number;
        to: number;
    };
    trackId: string;
    action: string;
    preserveStructure: boolean;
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
    preserveStructure?: boolean | undefined;
}>;
export type EditMusicSectionParams = z.infer<typeof EditMusicSectionParamsSchema>;
export declare const EditMusicSectionResponseSchema: z.ZodObject<{
    sectionUrl: z.ZodString;
    trackId: z.ZodString;
    appliedChanges: z.ZodArray<z.ZodString, "many">;
    expiresAt: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    trackId: string;
    sectionUrl: string;
    appliedChanges: string[];
    expiresAt?: number | undefined;
}, {
    trackId: string;
    sectionUrl: string;
    appliedChanges: string[];
    expiresAt?: number | undefined;
}>;
export type EditMusicSectionResponse = z.infer<typeof EditMusicSectionResponseSchema>;
export declare const GenerateSfxParamsSchema: z.ZodObject<{
    prompt: z.ZodString;
    seconds: z.ZodOptional<z.ZodNumber>;
    style: z.ZodOptional<z.ZodString>;
    complexity: z.ZodDefault<z.ZodEnum<["simple", "medium", "complex"]>>;
    loop: z.ZodDefault<z.ZodBoolean>;
    timing: z.ZodOptional<z.ZodObject<{
        targetBar: z.ZodOptional<z.ZodNumber>;
        fadeIn: z.ZodDefault<z.ZodNumber>;
        fadeOut: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        fadeIn: number;
        fadeOut: number;
        targetBar?: number | undefined;
    }, {
        targetBar?: number | undefined;
        fadeIn?: number | undefined;
        fadeOut?: number | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    prompt: string;
    complexity: "medium" | "simple" | "complex";
    loop: boolean;
    style?: string | undefined;
    seconds?: number | undefined;
    timing?: {
        fadeIn: number;
        fadeOut: number;
        targetBar?: number | undefined;
    } | undefined;
}, {
    prompt: string;
    style?: string | undefined;
    seconds?: number | undefined;
    complexity?: "medium" | "simple" | "complex" | undefined;
    loop?: boolean | undefined;
    timing?: {
        targetBar?: number | undefined;
        fadeIn?: number | undefined;
        fadeOut?: number | undefined;
    } | undefined;
}>;
export type GenerateSfxParams = z.infer<typeof GenerateSfxParamsSchema>;
export declare const GenerateSfxResponseSchema: z.ZodObject<{
    sfxId: z.ZodString;
    url: z.ZodString;
    duration: z.ZodNumber;
    loop: z.ZodBoolean;
    metadata: z.ZodObject<{
        prompt: z.ZodString;
        style: z.ZodOptional<z.ZodString>;
        complexity: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        prompt: string;
        complexity: string;
        style?: string | undefined;
    }, {
        prompt: string;
        complexity: string;
        style?: string | undefined;
    }>;
    expiresAt: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    url: string;
    duration: number;
    metadata: {
        prompt: string;
        complexity: string;
        style?: string | undefined;
    };
    loop: boolean;
    sfxId: string;
    expiresAt?: number | undefined;
}, {
    url: string;
    duration: number;
    metadata: {
        prompt: string;
        complexity: string;
        style?: string | undefined;
    };
    loop: boolean;
    sfxId: string;
    expiresAt?: number | undefined;
}>;
export type GenerateSfxResponse = z.infer<typeof GenerateSfxResponseSchema>;
export declare const MixdownParamsSchema: z.ZodObject<{
    trackId: z.ZodString;
    stems: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    format: z.ZodDefault<z.ZodEnum<["wav", "mp3"]>>;
    quality: z.ZodDefault<z.ZodEnum<["low", "medium", "high"]>>;
    normalize: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    trackId: string;
    format: "wav" | "mp3";
    quality: "low" | "high" | "medium";
    normalize: boolean;
    stems?: string[] | undefined;
}, {
    trackId: string;
    stems?: string[] | undefined;
    format?: "wav" | "mp3" | undefined;
    quality?: "low" | "high" | "medium" | undefined;
    normalize?: boolean | undefined;
}>;
export type MixdownParams = z.infer<typeof MixdownParamsSchema>;
export declare const MixdownResponseSchema: z.ZodObject<{
    downloadUrl: z.ZodString;
    format: z.ZodString;
    duration: z.ZodNumber;
    fileSize: z.ZodNumber;
    expiresAt: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    duration: number;
    expiresAt: number;
    format: string;
    downloadUrl: string;
    fileSize: number;
}, {
    duration: number;
    expiresAt: number;
    format: string;
    downloadUrl: string;
    fileSize: number;
}>;
export type MixdownResponse = z.infer<typeof MixdownResponseSchema>;
export declare const MusicLibraryItemSchema: z.ZodObject<{
    id: z.ZodString;
    title: z.ZodString;
    tracks: z.ZodArray<z.ZodObject<{
        slot: z.ZodString;
        trackId: z.ZodString;
        prompt: z.ZodString;
        metadata: z.ZodRecord<z.ZodString, z.ZodAny>;
    }, "strip", z.ZodTypeAny, {
        slot: string;
        prompt: string;
        metadata: Record<string, any>;
        trackId: string;
    }, {
        slot: string;
        prompt: string;
        metadata: Record<string, any>;
        trackId: string;
    }>, "many">;
    composition: z.ZodObject<{
        bpm: z.ZodNumber;
        key: z.ZodOptional<z.ZodString>;
        mood: z.ZodOptional<z.ZodString>;
        style: z.ZodOptional<z.ZodString>;
        bars: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        bpm: number;
        bars: number;
        key?: string | undefined;
        mood?: string | undefined;
        style?: string | undefined;
    }, {
        bpm: number;
        bars: number;
        key?: string | undefined;
        mood?: string | undefined;
        style?: string | undefined;
    }>;
    createdAt: z.ZodNumber;
    updatedAt: z.ZodNumber;
    tags: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    id: string;
    title: string;
    tracks: {
        slot: string;
        prompt: string;
        metadata: Record<string, any>;
        trackId: string;
    }[];
    composition: {
        bpm: number;
        bars: number;
        key?: string | undefined;
        mood?: string | undefined;
        style?: string | undefined;
    };
    createdAt: number;
    updatedAt: number;
    tags?: string[] | undefined;
}, {
    id: string;
    title: string;
    tracks: {
        slot: string;
        prompt: string;
        metadata: Record<string, any>;
        trackId: string;
    }[];
    composition: {
        bpm: number;
        bars: number;
        key?: string | undefined;
        mood?: string | undefined;
        style?: string | undefined;
    };
    createdAt: number;
    updatedAt: number;
    tags?: string[] | undefined;
}>;
export type MusicLibraryItem = z.infer<typeof MusicLibraryItemSchema>;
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
export type ManageSessionParams = z.infer<typeof ManageSessionParamsSchema>;
export declare const ManageSessionResponseSchema: z.ZodObject<{
    success: z.ZodBoolean;
    conversationId: z.ZodOptional<z.ZodString>;
    token: z.ZodOptional<z.ZodString>;
    status: z.ZodString;
    meta: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    timestamp: z.ZodString;
}, "strip", z.ZodTypeAny, {
    status: string;
    success: boolean;
    timestamp: string;
    token?: string | undefined;
    conversationId?: string | undefined;
    meta?: Record<string, any> | undefined;
}, {
    status: string;
    success: boolean;
    timestamp: string;
    token?: string | undefined;
    conversationId?: string | undefined;
    meta?: Record<string, any> | undefined;
}>;
export type ManageSessionResponse = z.infer<typeof ManageSessionResponseSchema>;
export declare const generateSfxSchema: z.ZodObject<{
    prompt: z.ZodString;
    seconds: z.ZodOptional<z.ZodNumber>;
    style: z.ZodOptional<z.ZodString>;
    complexity: z.ZodDefault<z.ZodEnum<["simple", "medium", "complex"]>>;
    loop: z.ZodDefault<z.ZodBoolean>;
    timing: z.ZodOptional<z.ZodObject<{
        targetBar: z.ZodOptional<z.ZodNumber>;
        fadeIn: z.ZodDefault<z.ZodNumber>;
        fadeOut: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        fadeIn: number;
        fadeOut: number;
        targetBar?: number | undefined;
    }, {
        targetBar?: number | undefined;
        fadeIn?: number | undefined;
        fadeOut?: number | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    prompt: string;
    complexity: "medium" | "simple" | "complex";
    loop: boolean;
    style?: string | undefined;
    seconds?: number | undefined;
    timing?: {
        fadeIn: number;
        fadeOut: number;
        targetBar?: number | undefined;
    } | undefined;
}, {
    prompt: string;
    style?: string | undefined;
    seconds?: number | undefined;
    complexity?: "medium" | "simple" | "complex" | undefined;
    loop?: boolean | undefined;
    timing?: {
        targetBar?: number | undefined;
        fadeIn?: number | undefined;
        fadeOut?: number | undefined;
    } | undefined;
}>;
export declare const mixdownSchema: z.ZodObject<{
    trackId: z.ZodString;
    stems: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    format: z.ZodDefault<z.ZodEnum<["wav", "mp3"]>>;
    quality: z.ZodDefault<z.ZodEnum<["low", "medium", "high"]>>;
    normalize: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    trackId: string;
    format: "wav" | "mp3";
    quality: "low" | "high" | "medium";
    normalize: boolean;
    stems?: string[] | undefined;
}, {
    trackId: string;
    stems?: string[] | undefined;
    format?: "wav" | "mp3" | undefined;
    quality?: "low" | "high" | "medium" | undefined;
    normalize?: boolean | undefined;
}>;
export declare const manageSessionSchema: z.ZodObject<{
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
