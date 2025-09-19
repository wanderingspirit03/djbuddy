import { z } from 'zod';

// MCP Tool Response Schema
export const McpResponseSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.any().optional(),
  }).optional(),
  metadata: z.object({
    requestId: z.string(),
    timestamp: z.number(),
    duration: z.number().optional(),
  }),
});

export type McpResponse<T = any> = z.infer<typeof McpResponseSchema> & {
  data?: T;
};

// Session Management Parameters
export const ManageSessionParamsSchema = z.object({
  action: z.enum(['start', 'end', 'status', 'refresh']),
  agentId: z.string().optional(),
  participantName: z.string().optional(),
  config: z.object({
    enableWebRTC: z.boolean().default(true),
    enableBeginnerMode: z.boolean().default(false),
    audioQuality: z.enum(['low', 'medium', 'high']).default('medium'),
  }).optional(),
});

export type ManageSessionParams = z.infer<typeof ManageSessionParamsSchema>;

// Session Management Response
export const ManageSessionResponseSchema = z.object({
  conversationId: z.string().optional(),
  token: z.string().optional(),
  status: z.enum(['active', 'ended', 'error', 'connecting']),
  agentInfo: z.object({
    agentId: z.string(),
    name: z.string(),
    capabilities: z.array(z.string()),
  }).optional(),
  deviceInfo: z.object({
    supportedFormats: z.array(z.string()),
    webRTCSupported: z.boolean(),
    microphonePermission: z.boolean(),
  }).optional(),
});

export type ManageSessionResponse = z.infer<typeof ManageSessionResponseSchema>;

// Tool Execution Context
export const ToolExecutionContextSchema = z.object({
  sessionId: z.string(),
  userId: z.string().optional(),
  requestId: z.string(),
  timestamp: z.number(),
  audioContext: z.object({
    currentBar: z.number(),
    isPlaying: z.boolean(),
    activeTracks: z.array(z.string()),
  }).optional(),
  teachingContext: z.object({
    currentStep: z.string(),
    stepProgress: z.number(),
    beginnerMode: z.boolean(),
  }).optional(),
});

export type ToolExecutionContext = z.infer<typeof ToolExecutionContextSchema>;

// API Error Codes
export enum McpErrorCode {
  INVALID_PARAMS = 'INVALID_PARAMS',
  INVALID_TOOL_CALL = 'INVALID_TOOL_CALL',
  AUTHENTICATION_FAILED = 'AUTHENTICATION_FAILED',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE',
  GENERATION_FAILED = 'GENERATION_FAILED',
  AUDIO_PROCESSING_ERROR = 'AUDIO_PROCESSING_ERROR',
  CONVERSATION_ERROR = 'CONVERSATION_ERROR',
  TIMEOUT = 'TIMEOUT',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
}

// Tool Definition Schema
export const ToolDefinitionSchema = z.object({
  name: z.string(),
  description: z.string(),
  parameters: z.record(z.any()),
  examples: z.array(z.object({
    description: z.string(),
    parameters: z.record(z.any()),
    expectedResponse: z.any(),
  })).optional(),
  rateLimits: z.object({
    maxConcurrent: z.number().default(1),
    cooldownMs: z.number().default(0),
    quotaPerMinute: z.number().optional(),
  }).optional(),
});

export type ToolDefinition = z.infer<typeof ToolDefinitionSchema>;

// Alias for backward compatibility
export type MCPToolDefinition = ToolDefinition;

// MCP Tool Names
export type MCPToolName =
  | 'compose_music'
  | 'edit_music_section'
  | 'generate_sfx'
  | 'mixdown'
  | 'manage_session';

// Generic MCP Tool Parameters
export type MCPToolParams = Record<string, any>;

// Generic MCP Tool Response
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