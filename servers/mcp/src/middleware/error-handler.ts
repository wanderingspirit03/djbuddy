import { Request, Response, NextFunction } from 'express';
import { McpErrorCode } from '../shared';
import { winstonLogger } from './logger';
import { LoggedRequest } from './logger';

export interface ApiError extends Error {
  statusCode?: number;
  code?: McpErrorCode;
  details?: any;
}

export const errorHandler = (
  error: ApiError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const loggedReq = req as LoggedRequest;

  // Default error response
  let statusCode = error.statusCode || 500;
  let errorCode = error.code || McpErrorCode.INTERNAL_ERROR;
  let message = error.message || 'An unexpected error occurred';

  // Handle specific error types
  if (error.name === 'ValidationError') {
    statusCode = 400;
    errorCode = McpErrorCode.INVALID_PARAMS;
  } else if (error.name === 'UnauthorizedError') {
    statusCode = 401;
    errorCode = McpErrorCode.AUTHENTICATION_FAILED;
  } else if (error.message.includes('rate limit')) {
    statusCode = 429;
    errorCode = McpErrorCode.RATE_LIMIT_EXCEEDED;
  } else if (error.message.includes('timeout')) {
    statusCode = 408;
    errorCode = McpErrorCode.TIMEOUT;
  }

  // Log error
  winstonLogger.error('Request error', {
    requestId: loggedReq.requestId,
    error: {
      name: error.name,
      message: error.message,
      stack: error.stack,
      code: errorCode,
      statusCode,
      details: error.details,
    },
    request: {
      method: req.method,
      url: req.url,
      headers: req.headers,
      body: req.body,
    },
  });

  // Send error response
  res.status(statusCode).json({
    success: false,
    error: {
      code: errorCode,
      message,
      details: process.env.NODE_ENV === 'development' ? error.details : undefined,
    },
    metadata: {
      requestId: loggedReq.requestId,
      timestamp: Date.now(),
    },
  });
};

// Create an API error
export const createApiError = (
  message: string,
  statusCode: number = 500,
  code: McpErrorCode = McpErrorCode.INTERNAL_ERROR,
  details?: any
): ApiError => {
  const error = new Error(message) as ApiError;
  error.statusCode = statusCode;
  error.code = code;
  error.details = details;
  return error;
};

// Async error wrapper
export const asyncHandler = (fn: Function) => (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};