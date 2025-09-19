/**
 * API Types for DJ Buddy Server
 * Common interfaces for HTTP requests and responses
 */

// Base API Response
export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, any>;
  };
  timestamp: string;
  requestId?: string;
}

// Conversation Token API
export interface ConversationTokenRequestBody {
  agentId: string;
  participantName?: string;
}

export interface ConversationTokenResponseData {
  token: string;
  expiresAt: string;
  conversationId: string;
}

// Health Check API
export interface HealthCheckResponse {
  status: 'healthy' | 'unhealthy';
  version: string;
  uptime: number;
  dependencies: {
    elevenlabs: 'up' | 'down';
    database?: 'up' | 'down';
  };
}

// Authentication
export interface AuthContext {
  apiKey: string;
  userId?: string;
  sessionId?: string;
  permissions: string[];
}

// Rate Limiting
export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
}

// Logging Context
export interface LogContext {
  requestId: string;
  userId?: string;
  sessionId?: string;
  action: string;
  resource?: string;
  metadata?: Record<string, any>;
}

// Error Types
export enum ErrorCode {
  // Client Errors (4xx)
  BAD_REQUEST = 'BAD_REQUEST',
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  NOT_FOUND = 'NOT_FOUND',
  RATE_LIMITED = 'RATE_LIMITED',
  VALIDATION_ERROR = 'VALIDATION_ERROR',

  // Server Errors (5xx)
  INTERNAL_ERROR = 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE',
  EXTERNAL_API_ERROR = 'EXTERNAL_API_ERROR',

  // Business Logic Errors
  INVALID_TOOL_CALL = 'INVALID_TOOL_CALL',
  GENERATION_FAILED = 'GENERATION_FAILED',
  SESSION_EXPIRED = 'SESSION_EXPIRED'
}

export interface APIError {
  code: ErrorCode;
  message: string;
  statusCode: number;
  details?: Record<string, any>;
}

// Request/Response Middleware Types
export interface RequestContext {
  requestId: string;
  startTime: number;
  userId?: string;
  sessionId?: string;
  userAgent?: string;
  ip?: string;
}