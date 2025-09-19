import { z } from 'zod';
export declare const McpResponseSchema: z.ZodObject<{
    success: z.ZodBoolean;
    data: z.ZodOptional<z.ZodAny>;
    error: z.ZodOptional<z.ZodObject<{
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
    }>>;
    metadata: z.ZodObject<{
        requestId: z.ZodString;
        timestamp: z.ZodNumber;
        duration: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        requestId: string;
        timestamp: number;
        duration?: number | undefined;
    }, {
        requestId: string;
        timestamp: number;
        duration?: number | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    metadata: {
        requestId: string;
        timestamp: number;
        duration?: number | undefined;
    };
    success: boolean;
    error?: {
        code: string;
        message: string;
        details?: any;
    } | undefined;
    data?: any;
}, {
    metadata: {
        requestId: string;
        timestamp: number;
        duration?: number | undefined;
    };
    success: boolean;
    error?: {
        code: string;
        message: string;
        details?: any;
    } | undefined;
    data?: any;
}>;
export type McpResponse<T = any> = z.infer<typeof McpResponseSchema> & {
    data?: T;
};
export declare const ManageSessionParamsSchema: z.ZodObject<{
    action: z.ZodEnum<["start", "end", "status", "refresh"]>;
    agentId: z.ZodOptional<z.ZodString>;
    participantName: z.ZodOptional<z.ZodString>;
    config: z.ZodOptional<z.ZodObject<{
        enableWebRTC: z.ZodDefault<z.ZodBoolean>;
        enableBeginnerMode: z.ZodDefault<z.ZodBoolean>;
        audioQuality: z.ZodDefault<z.ZodEnum<["low", "medium", "high"]>>;
    }, "strip", z.ZodTypeAny, {
        enableWebRTC: boolean;
        enableBeginnerMode: boolean;
        audioQuality: "low" | "high" | "medium";
    }, {
        enableWebRTC?: boolean | undefined;
        enableBeginnerMode?: boolean | undefined;
        audioQuality?: "low" | "high" | "medium" | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    action: "status" | "start" | "end" | "refresh";
    agentId?: string | undefined;
    participantName?: string | undefined;
    config?: {
        enableWebRTC: boolean;
        enableBeginnerMode: boolean;
        audioQuality: "low" | "high" | "medium";
    } | undefined;
}, {
    action: "status" | "start" | "end" | "refresh";
    agentId?: string | undefined;
    participantName?: string | undefined;
    config?: {
        enableWebRTC?: boolean | undefined;
        enableBeginnerMode?: boolean | undefined;
        audioQuality?: "low" | "high" | "medium" | undefined;
    } | undefined;
}>;
export type ManageSessionParams = z.infer<typeof ManageSessionParamsSchema>;
export declare const ManageSessionResponseSchema: z.ZodObject<{
    conversationId: z.ZodOptional<z.ZodString>;
    token: z.ZodOptional<z.ZodString>;
    status: z.ZodEnum<["active", "ended", "error", "connecting"]>;
    agentInfo: z.ZodOptional<z.ZodObject<{
        agentId: z.ZodString;
        name: z.ZodString;
        capabilities: z.ZodArray<z.ZodString, "many">;
    }, "strip", z.ZodTypeAny, {
        agentId: string;
        name: string;
        capabilities: string[];
    }, {
        agentId: string;
        name: string;
        capabilities: string[];
    }>>;
    deviceInfo: z.ZodOptional<z.ZodObject<{
        supportedFormats: z.ZodArray<z.ZodString, "many">;
        webRTCSupported: z.ZodBoolean;
        microphonePermission: z.ZodBoolean;
    }, "strip", z.ZodTypeAny, {
        supportedFormats: string[];
        webRTCSupported: boolean;
        microphonePermission: boolean;
    }, {
        supportedFormats: string[];
        webRTCSupported: boolean;
        microphonePermission: boolean;
    }>>;
}, "strip", z.ZodTypeAny, {
    status: "error" | "connecting" | "active" | "ended";
    token?: string | undefined;
    conversationId?: string | undefined;
    agentInfo?: {
        agentId: string;
        name: string;
        capabilities: string[];
    } | undefined;
    deviceInfo?: {
        supportedFormats: string[];
        webRTCSupported: boolean;
        microphonePermission: boolean;
    } | undefined;
}, {
    status: "error" | "connecting" | "active" | "ended";
    token?: string | undefined;
    conversationId?: string | undefined;
    agentInfo?: {
        agentId: string;
        name: string;
        capabilities: string[];
    } | undefined;
    deviceInfo?: {
        supportedFormats: string[];
        webRTCSupported: boolean;
        microphonePermission: boolean;
    } | undefined;
}>;
export type ManageSessionResponse = z.infer<typeof ManageSessionResponseSchema>;
export declare const ToolExecutionContextSchema: z.ZodObject<{
    sessionId: z.ZodString;
    userId: z.ZodOptional<z.ZodString>;
    requestId: z.ZodString;
    timestamp: z.ZodNumber;
    audioContext: z.ZodOptional<z.ZodObject<{
        currentBar: z.ZodNumber;
        isPlaying: z.ZodBoolean;
        activeTracks: z.ZodArray<z.ZodString, "many">;
    }, "strip", z.ZodTypeAny, {
        isPlaying: boolean;
        currentBar: number;
        activeTracks: string[];
    }, {
        isPlaying: boolean;
        currentBar: number;
        activeTracks: string[];
    }>>;
    teachingContext: z.ZodOptional<z.ZodObject<{
        currentStep: z.ZodString;
        stepProgress: z.ZodNumber;
        beginnerMode: z.ZodBoolean;
    }, "strip", z.ZodTypeAny, {
        currentStep: string;
        stepProgress: number;
        beginnerMode: boolean;
    }, {
        currentStep: string;
        stepProgress: number;
        beginnerMode: boolean;
    }>>;
}, "strip", z.ZodTypeAny, {
    requestId: string;
    timestamp: number;
    sessionId: string;
    userId?: string | undefined;
    audioContext?: {
        isPlaying: boolean;
        currentBar: number;
        activeTracks: string[];
    } | undefined;
    teachingContext?: {
        currentStep: string;
        stepProgress: number;
        beginnerMode: boolean;
    } | undefined;
}, {
    requestId: string;
    timestamp: number;
    sessionId: string;
    userId?: string | undefined;
    audioContext?: {
        isPlaying: boolean;
        currentBar: number;
        activeTracks: string[];
    } | undefined;
    teachingContext?: {
        currentStep: string;
        stepProgress: number;
        beginnerMode: boolean;
    } | undefined;
}>;
export type ToolExecutionContext = z.infer<typeof ToolExecutionContextSchema>;
export declare enum McpErrorCode {
    INVALID_PARAMS = "INVALID_PARAMS",
    INVALID_TOOL_CALL = "INVALID_TOOL_CALL",
    AUTHENTICATION_FAILED = "AUTHENTICATION_FAILED",
    RATE_LIMIT_EXCEEDED = "RATE_LIMIT_EXCEEDED",
    SERVICE_UNAVAILABLE = "SERVICE_UNAVAILABLE",
    GENERATION_FAILED = "GENERATION_FAILED",
    AUDIO_PROCESSING_ERROR = "AUDIO_PROCESSING_ERROR",
    CONVERSATION_ERROR = "CONVERSATION_ERROR",
    TIMEOUT = "TIMEOUT",
    INTERNAL_ERROR = "INTERNAL_ERROR"
}
export declare const ToolDefinitionSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodString;
    parameters: z.ZodRecord<z.ZodString, z.ZodAny>;
    examples: z.ZodOptional<z.ZodArray<z.ZodObject<{
        description: z.ZodString;
        parameters: z.ZodRecord<z.ZodString, z.ZodAny>;
        expectedResponse: z.ZodAny;
    }, "strip", z.ZodTypeAny, {
        description: string;
        parameters: Record<string, any>;
        expectedResponse?: any;
    }, {
        description: string;
        parameters: Record<string, any>;
        expectedResponse?: any;
    }>, "many">>;
    rateLimits: z.ZodOptional<z.ZodObject<{
        maxConcurrent: z.ZodDefault<z.ZodNumber>;
        cooldownMs: z.ZodDefault<z.ZodNumber>;
        quotaPerMinute: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        maxConcurrent: number;
        cooldownMs: number;
        quotaPerMinute?: number | undefined;
    }, {
        maxConcurrent?: number | undefined;
        cooldownMs?: number | undefined;
        quotaPerMinute?: number | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    name: string;
    description: string;
    parameters: Record<string, any>;
    examples?: {
        description: string;
        parameters: Record<string, any>;
        expectedResponse?: any;
    }[] | undefined;
    rateLimits?: {
        maxConcurrent: number;
        cooldownMs: number;
        quotaPerMinute?: number | undefined;
    } | undefined;
}, {
    name: string;
    description: string;
    parameters: Record<string, any>;
    examples?: {
        description: string;
        parameters: Record<string, any>;
        expectedResponse?: any;
    }[] | undefined;
    rateLimits?: {
        maxConcurrent?: number | undefined;
        cooldownMs?: number | undefined;
        quotaPerMinute?: number | undefined;
    } | undefined;
}>;
export type ToolDefinition = z.infer<typeof ToolDefinitionSchema>;
export type MCPToolDefinition = ToolDefinition;
export type MCPToolName = 'compose_music' | 'edit_music_section' | 'generate_sfx' | 'mixdown' | 'manage_session';
export type MCPToolParams = Record<string, any>;
export interface MCPToolResponse<T = any> {
    success: boolean;
    data?: T;
    error?: {
        code: string;
        message: string;
        details?: any;
    };
    metadata?: {
        requestId: string;
        timestamp: number;
        duration?: number;
    };
}
