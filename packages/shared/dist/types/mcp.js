"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ToolDefinitionSchema = exports.McpErrorCode = exports.ToolExecutionContextSchema = exports.ManageSessionResponseSchema = exports.ManageSessionParamsSchema = exports.McpResponseSchema = void 0;
const zod_1 = require("zod");
// MCP Tool Response Schema
exports.McpResponseSchema = zod_1.z.object({
    success: zod_1.z.boolean(),
    data: zod_1.z.any().optional(),
    error: zod_1.z.object({
        code: zod_1.z.string(),
        message: zod_1.z.string(),
        details: zod_1.z.any().optional(),
    }).optional(),
    metadata: zod_1.z.object({
        requestId: zod_1.z.string(),
        timestamp: zod_1.z.number(),
        duration: zod_1.z.number().optional(),
    }),
});
// Session Management Parameters
exports.ManageSessionParamsSchema = zod_1.z.object({
    action: zod_1.z.enum(['start', 'end', 'status', 'refresh']),
    agentId: zod_1.z.string().optional(),
    participantName: zod_1.z.string().optional(),
    config: zod_1.z.object({
        enableWebRTC: zod_1.z.boolean().default(true),
        enableBeginnerMode: zod_1.z.boolean().default(false),
        audioQuality: zod_1.z.enum(['low', 'medium', 'high']).default('medium'),
    }).optional(),
});
// Session Management Response
exports.ManageSessionResponseSchema = zod_1.z.object({
    conversationId: zod_1.z.string().optional(),
    token: zod_1.z.string().optional(),
    status: zod_1.z.enum(['active', 'ended', 'error', 'connecting']),
    agentInfo: zod_1.z.object({
        agentId: zod_1.z.string(),
        name: zod_1.z.string(),
        capabilities: zod_1.z.array(zod_1.z.string()),
    }).optional(),
    deviceInfo: zod_1.z.object({
        supportedFormats: zod_1.z.array(zod_1.z.string()),
        webRTCSupported: zod_1.z.boolean(),
        microphonePermission: zod_1.z.boolean(),
    }).optional(),
});
// Tool Execution Context
exports.ToolExecutionContextSchema = zod_1.z.object({
    sessionId: zod_1.z.string(),
    userId: zod_1.z.string().optional(),
    requestId: zod_1.z.string(),
    timestamp: zod_1.z.number(),
    audioContext: zod_1.z.object({
        currentBar: zod_1.z.number(),
        isPlaying: zod_1.z.boolean(),
        activeTracks: zod_1.z.array(zod_1.z.string()),
    }).optional(),
    teachingContext: zod_1.z.object({
        currentStep: zod_1.z.string(),
        stepProgress: zod_1.z.number(),
        beginnerMode: zod_1.z.boolean(),
    }).optional(),
});
// API Error Codes
var McpErrorCode;
(function (McpErrorCode) {
    McpErrorCode["INVALID_PARAMS"] = "INVALID_PARAMS";
    McpErrorCode["INVALID_TOOL_CALL"] = "INVALID_TOOL_CALL";
    McpErrorCode["AUTHENTICATION_FAILED"] = "AUTHENTICATION_FAILED";
    McpErrorCode["RATE_LIMIT_EXCEEDED"] = "RATE_LIMIT_EXCEEDED";
    McpErrorCode["SERVICE_UNAVAILABLE"] = "SERVICE_UNAVAILABLE";
    McpErrorCode["GENERATION_FAILED"] = "GENERATION_FAILED";
    McpErrorCode["AUDIO_PROCESSING_ERROR"] = "AUDIO_PROCESSING_ERROR";
    McpErrorCode["CONVERSATION_ERROR"] = "CONVERSATION_ERROR";
    McpErrorCode["TIMEOUT"] = "TIMEOUT";
    McpErrorCode["INTERNAL_ERROR"] = "INTERNAL_ERROR";
})(McpErrorCode || (exports.McpErrorCode = McpErrorCode = {}));
// Tool Definition Schema
exports.ToolDefinitionSchema = zod_1.z.object({
    name: zod_1.z.string(),
    description: zod_1.z.string(),
    parameters: zod_1.z.record(zod_1.z.any()),
    examples: zod_1.z.array(zod_1.z.object({
        description: zod_1.z.string(),
        parameters: zod_1.z.record(zod_1.z.any()),
        expectedResponse: zod_1.z.any(),
    })).optional(),
    rateLimits: zod_1.z.object({
        maxConcurrent: zod_1.z.number().default(1),
        cooldownMs: zod_1.z.number().default(0),
        quotaPerMinute: zod_1.z.number().optional(),
    }).optional(),
});
