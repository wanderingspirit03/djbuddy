import { z } from 'zod';
export declare enum AudioSlot {
    DRUMS = "drums",
    BASS = "bass",
    MELODY = "melody",
    SFX = "sfx"
}
export declare const AudioTrackSchema: z.ZodObject<{
    id: z.ZodString;
    slot: z.ZodNativeEnum<typeof AudioSlot>;
    url: z.ZodString;
    duration: z.ZodNumber;
    bpm: z.ZodNumber;
    key: z.ZodOptional<z.ZodString>;
    bars: z.ZodNumber;
    volume: z.ZodDefault<z.ZodNumber>;
    muted: z.ZodDefault<z.ZodBoolean>;
    metadata: z.ZodOptional<z.ZodObject<{
        title: z.ZodOptional<z.ZodString>;
        prompt: z.ZodOptional<z.ZodString>;
        seed: z.ZodOptional<z.ZodNumber>;
        generatedAt: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        title?: string | undefined;
        prompt?: string | undefined;
        seed?: number | undefined;
        generatedAt?: number | undefined;
    }, {
        title?: string | undefined;
        prompt?: string | undefined;
        seed?: number | undefined;
        generatedAt?: number | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    slot: AudioSlot;
    url: string;
    duration: number;
    bpm: number;
    bars: number;
    volume: number;
    muted: boolean;
    key?: string | undefined;
    metadata?: {
        title?: string | undefined;
        prompt?: string | undefined;
        seed?: number | undefined;
        generatedAt?: number | undefined;
    } | undefined;
}, {
    id: string;
    slot: AudioSlot;
    url: string;
    duration: number;
    bpm: number;
    bars: number;
    key?: string | undefined;
    volume?: number | undefined;
    muted?: boolean | undefined;
    metadata?: {
        title?: string | undefined;
        prompt?: string | undefined;
        seed?: number | undefined;
        generatedAt?: number | undefined;
    } | undefined;
}>;
export type AudioTrack = z.infer<typeof AudioTrackSchema>;
export declare const BarEventSchema: z.ZodObject<{
    type: z.ZodEnum<["change", "speech", "effect"]>;
    targetBar: z.ZodNumber;
    slot: z.ZodOptional<z.ZodNativeEnum<typeof AudioSlot>>;
    trackId: z.ZodOptional<z.ZodString>;
    speechText: z.ZodOptional<z.ZodString>;
    crossfadeDuration: z.ZodDefault<z.ZodNumber>;
    scheduled: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    type: "change" | "speech" | "effect";
    targetBar: number;
    crossfadeDuration: number;
    scheduled: boolean;
    slot?: AudioSlot | undefined;
    trackId?: string | undefined;
    speechText?: string | undefined;
}, {
    type: "change" | "speech" | "effect";
    targetBar: number;
    slot?: AudioSlot | undefined;
    trackId?: string | undefined;
    speechText?: string | undefined;
    crossfadeDuration?: number | undefined;
    scheduled?: boolean | undefined;
}>;
export type BarEvent = z.infer<typeof BarEventSchema>;
export declare const AudioEngineStateSchema: z.ZodObject<{
    isPlaying: z.ZodDefault<z.ZodBoolean>;
    currentBar: z.ZodDefault<z.ZodNumber>;
    totalBars: z.ZodDefault<z.ZodNumber>;
    bpm: z.ZodDefault<z.ZodNumber>;
    tracks: z.ZodRecord<z.ZodNativeEnum<typeof AudioSlot>, z.ZodOptional<z.ZodObject<{
        id: z.ZodString;
        slot: z.ZodNativeEnum<typeof AudioSlot>;
        url: z.ZodString;
        duration: z.ZodNumber;
        bpm: z.ZodNumber;
        key: z.ZodOptional<z.ZodString>;
        bars: z.ZodNumber;
        volume: z.ZodDefault<z.ZodNumber>;
        muted: z.ZodDefault<z.ZodBoolean>;
        metadata: z.ZodOptional<z.ZodObject<{
            title: z.ZodOptional<z.ZodString>;
            prompt: z.ZodOptional<z.ZodString>;
            seed: z.ZodOptional<z.ZodNumber>;
            generatedAt: z.ZodOptional<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            title?: string | undefined;
            prompt?: string | undefined;
            seed?: number | undefined;
            generatedAt?: number | undefined;
        }, {
            title?: string | undefined;
            prompt?: string | undefined;
            seed?: number | undefined;
            generatedAt?: number | undefined;
        }>>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        slot: AudioSlot;
        url: string;
        duration: number;
        bpm: number;
        bars: number;
        volume: number;
        muted: boolean;
        key?: string | undefined;
        metadata?: {
            title?: string | undefined;
            prompt?: string | undefined;
            seed?: number | undefined;
            generatedAt?: number | undefined;
        } | undefined;
    }, {
        id: string;
        slot: AudioSlot;
        url: string;
        duration: number;
        bpm: number;
        bars: number;
        key?: string | undefined;
        volume?: number | undefined;
        muted?: boolean | undefined;
        metadata?: {
            title?: string | undefined;
            prompt?: string | undefined;
            seed?: number | undefined;
            generatedAt?: number | undefined;
        } | undefined;
    }>>>;
    scheduledEvents: z.ZodArray<z.ZodObject<{
        type: z.ZodEnum<["change", "speech", "effect"]>;
        targetBar: z.ZodNumber;
        slot: z.ZodOptional<z.ZodNativeEnum<typeof AudioSlot>>;
        trackId: z.ZodOptional<z.ZodString>;
        speechText: z.ZodOptional<z.ZodString>;
        crossfadeDuration: z.ZodDefault<z.ZodNumber>;
        scheduled: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        type: "change" | "speech" | "effect";
        targetBar: number;
        crossfadeDuration: number;
        scheduled: boolean;
        slot?: AudioSlot | undefined;
        trackId?: string | undefined;
        speechText?: string | undefined;
    }, {
        type: "change" | "speech" | "effect";
        targetBar: number;
        slot?: AudioSlot | undefined;
        trackId?: string | undefined;
        speechText?: string | undefined;
        crossfadeDuration?: number | undefined;
        scheduled?: boolean | undefined;
    }>, "many">;
    masterVolume: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    bpm: number;
    isPlaying: boolean;
    currentBar: number;
    totalBars: number;
    tracks: Partial<Record<AudioSlot, {
        id: string;
        slot: AudioSlot;
        url: string;
        duration: number;
        bpm: number;
        bars: number;
        volume: number;
        muted: boolean;
        key?: string | undefined;
        metadata?: {
            title?: string | undefined;
            prompt?: string | undefined;
            seed?: number | undefined;
            generatedAt?: number | undefined;
        } | undefined;
    } | undefined>>;
    scheduledEvents: {
        type: "change" | "speech" | "effect";
        targetBar: number;
        crossfadeDuration: number;
        scheduled: boolean;
        slot?: AudioSlot | undefined;
        trackId?: string | undefined;
        speechText?: string | undefined;
    }[];
    masterVolume: number;
}, {
    tracks: Partial<Record<AudioSlot, {
        id: string;
        slot: AudioSlot;
        url: string;
        duration: number;
        bpm: number;
        bars: number;
        key?: string | undefined;
        volume?: number | undefined;
        muted?: boolean | undefined;
        metadata?: {
            title?: string | undefined;
            prompt?: string | undefined;
            seed?: number | undefined;
            generatedAt?: number | undefined;
        } | undefined;
    } | undefined>>;
    scheduledEvents: {
        type: "change" | "speech" | "effect";
        targetBar: number;
        slot?: AudioSlot | undefined;
        trackId?: string | undefined;
        speechText?: string | undefined;
        crossfadeDuration?: number | undefined;
        scheduled?: boolean | undefined;
    }[];
    bpm?: number | undefined;
    isPlaying?: boolean | undefined;
    currentBar?: number | undefined;
    totalBars?: number | undefined;
    masterVolume?: number | undefined;
}>;
export type AudioEngineState = z.infer<typeof AudioEngineStateSchema>;
export declare const CrossfadeConfigSchema: z.ZodObject<{
    enabled: z.ZodDefault<z.ZodBoolean>;
    duration: z.ZodDefault<z.ZodNumber>;
    curve: z.ZodDefault<z.ZodEnum<["linear", "exponential", "logarithmic"]>>;
    barAlignment: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    duration: number;
    enabled: boolean;
    curve: "linear" | "exponential" | "logarithmic";
    barAlignment: boolean;
}, {
    duration?: number | undefined;
    enabled?: boolean | undefined;
    curve?: "linear" | "exponential" | "logarithmic" | undefined;
    barAlignment?: boolean | undefined;
}>;
export type CrossfadeConfig = z.infer<typeof CrossfadeConfigSchema>;
export declare const AudioBufferStateSchema: z.ZodObject<{
    isLoaded: z.ZodBoolean;
    isLoading: z.ZodBoolean;
    loadProgress: z.ZodNumber;
    error: z.ZodOptional<z.ZodString>;
    duration: z.ZodOptional<z.ZodNumber>;
    sampleRate: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    isLoaded: boolean;
    isLoading: boolean;
    loadProgress: number;
    duration?: number | undefined;
    error?: string | undefined;
    sampleRate?: number | undefined;
}, {
    isLoaded: boolean;
    isLoading: boolean;
    loadProgress: number;
    duration?: number | undefined;
    error?: string | undefined;
    sampleRate?: number | undefined;
}>;
export type AudioBufferState = z.infer<typeof AudioBufferStateSchema>;
export interface AudioError extends Error {
    type: 'LOADING_ERROR' | 'PLAYBACK_ERROR' | 'TIMING_ERROR' | 'CONTEXT_ERROR';
    details?: any;
}
