/**
 * Validation Schemas for DJ Buddy
 * Zod schemas for request validation
 */
import { z } from 'zod';
export declare const composeMusicSchema: z.ZodObject<{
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
export declare const editMusicSectionSchema: z.ZodObject<{
    trackId: z.ZodString;
    bars: z.ZodEffects<z.ZodObject<{
        from: z.ZodNumber;
        to: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        from: number;
        to: number;
    }, {
        from: number;
        to: number;
    }>, {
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
export declare const generateSfxSchema: z.ZodObject<{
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
export declare const mixdownSchema: z.ZodObject<{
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
export declare const conversationTokenSchema: z.ZodObject<{
    agentId: z.ZodString;
    participantName: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    agentId: string;
    participantName?: string | undefined;
}, {
    agentId: string;
    participantName?: string | undefined;
}>;
export declare const envSchema: z.ZodObject<{
    ELEVENLABS_API_KEY: z.ZodString;
    NODE_ENV: z.ZodDefault<z.ZodEnum<["development", "production", "test"]>>;
    PORT: z.ZodDefault<z.ZodEffects<z.ZodString, number, string>>;
    HOST: z.ZodDefault<z.ZodString>;
    JWT_SECRET: z.ZodString;
    API_RATE_LIMIT_WINDOW_MS: z.ZodDefault<z.ZodEffects<z.ZodString, number, string>>;
    API_RATE_LIMIT_MAX_REQUESTS: z.ZodDefault<z.ZodEffects<z.ZodString, number, string>>;
    LOG_LEVEL: z.ZodDefault<z.ZodEnum<["error", "warn", "info", "debug"]>>;
    ELEVENLABS_BASE_URL: z.ZodDefault<z.ZodString>;
    CACHE_TTL_SECONDS: z.ZodDefault<z.ZodEffects<z.ZodString, number, string>>;
    TOKEN_TTL_SECONDS: z.ZodDefault<z.ZodEffects<z.ZodString, number, string>>;
    ALLOWED_ORIGINS: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    NODE_ENV: "development" | "production" | "test";
    ELEVENLABS_API_KEY: string;
    PORT: number;
    HOST: string;
    JWT_SECRET: string;
    API_RATE_LIMIT_WINDOW_MS: number;
    API_RATE_LIMIT_MAX_REQUESTS: number;
    LOG_LEVEL: "error" | "warn" | "info" | "debug";
    ELEVENLABS_BASE_URL: string;
    CACHE_TTL_SECONDS: number;
    TOKEN_TTL_SECONDS: number;
    ALLOWED_ORIGINS: string;
}, {
    ELEVENLABS_API_KEY: string;
    JWT_SECRET: string;
    NODE_ENV?: "development" | "production" | "test" | undefined;
    PORT?: string | undefined;
    HOST?: string | undefined;
    API_RATE_LIMIT_WINDOW_MS?: string | undefined;
    API_RATE_LIMIT_MAX_REQUESTS?: string | undefined;
    LOG_LEVEL?: "error" | "warn" | "info" | "debug" | undefined;
    ELEVENLABS_BASE_URL?: string | undefined;
    CACHE_TTL_SECONDS?: string | undefined;
    TOKEN_TTL_SECONDS?: string | undefined;
    ALLOWED_ORIGINS?: string | undefined;
}>;
export declare const idSchema: z.ZodString;
export declare const urlSchema: z.ZodString;
export declare const positiveNumberSchema: z.ZodNumber;
export declare const nonEmptyStringSchema: z.ZodString;
export type ComposeMusicInput = z.infer<typeof composeMusicSchema>;
export type EditMusicSectionInput = z.infer<typeof editMusicSectionSchema>;
export type GenerateSfxInput = z.infer<typeof generateSfxSchema>;
export type MixdownInput = z.infer<typeof mixdownSchema>;
export type ManageSessionInput = z.infer<typeof manageSessionSchema>;
export type ConversationTokenInput = z.infer<typeof conversationTokenSchema>;
export type EnvConfig = z.infer<typeof envSchema>;
