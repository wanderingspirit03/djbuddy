/**
 * Error Handling Middleware
 * Centralized error processing and response formatting
 */

import { Request, Response, NextFunction } from 'express';
import { logger, logError } from '../utils/logger';
import { APIResponse, ErrorCode, APIError } from '../shared';
import { HTTP_STATUS } from '../shared';

/**
 * Custom error class for API errors
 */
export class AppError extends Error implements APIError {
  public readonly code: ErrorCode;
  public readonly statusCode: number;
  public readonly details?: Record<string, any>;

  constructor(
    code: ErrorCode,
    message: string,
    statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR,
    details?: Record<string, any>
  ) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;

    // Capture stack trace
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Global error handler middleware
 */
export const errorHandler = (
  error: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // If response already sent, delegate to default Express error handler
  if (res.headersSent) {
    return next(error);
  }

  let apiError: APIError;

  if (error instanceof AppError) {
    // Custom application error
    apiError = {
      code: error.code,
      message: error.message,
      statusCode: error.statusCode,
      details: error.details
    };
  } else if (error.name === 'ValidationError') {
    // Validation error (Zod or similar)
    apiError = {
      code: ErrorCode.VALIDATION_ERROR,
      message: 'Validation failed',
      statusCode: HTTP_STATUS.BAD_REQUEST,
      details: { validation: error.message }
    };
  } else if (error.name === 'SyntaxError' && 'body' in error) {
    // JSON parsing error
    apiError = {
      code: ErrorCode.BAD_REQUEST,
      message: 'Invalid JSON in request body',
      statusCode: HTTP_STATUS.BAD_REQUEST
    };
  } else if (error.name === 'UnauthorizedError') {
    // JWT errors
    apiError = {
      code: ErrorCode.UNAUTHORIZED,
      message: 'Invalid or expired authentication',
      statusCode: HTTP_STATUS.UNAUTHORIZED
    };
  } else {
    // Unknown error
    apiError = {
      code: ErrorCode.INTERNAL_ERROR,
      message: 'An unexpected error occurred',
      statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR
    };
  }

  // Log error with context
  logError(error, {
    requestId: req.requestId,
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.headers['user-agent'],
    userId: req.auth?.userId,
    apiError
  });

  // Send error response
  const response: APIResponse = {
    success: false,
    error: {
      code: apiError.code,
      message: apiError.message,
      ...(apiError.details && { details: apiError.details })
    },
    timestamp: new Date().toISOString(),
    requestId: req.requestId
  };

  res.status(apiError.statusCode).json(response);
};

/**
 * 404 Not Found handler
 */
export const notFoundHandler = (req: Request, res: Response) => {
  const response: APIResponse = {
    success: false,
    error: {
      code: ErrorCode.NOT_FOUND,
      message: `Route ${req.method} ${req.path} not found`
    },
    timestamp: new Date().toISOString(),
    requestId: req.requestId
  };

  res.status(HTTP_STATUS.NOT_FOUND).json(response);
};

/**
 * Async error wrapper
 * Wraps async route handlers to catch promise rejections
 */
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Helper functions for throwing specific errors
 */
export const throwBadRequest = (message: string, details?: Record<string, any>) => {
  throw new AppError(ErrorCode.BAD_REQUEST, message, HTTP_STATUS.BAD_REQUEST, details);
};

export const throwUnauthorized = (message: string = 'Authentication required') => {
  throw new AppError(ErrorCode.UNAUTHORIZED, message, HTTP_STATUS.UNAUTHORIZED);
};

export const throwForbidden = (message: string = 'Permission denied') => {
  throw new AppError(ErrorCode.FORBIDDEN, message, HTTP_STATUS.FORBIDDEN);
};

export const throwNotFound = (message: string = 'Resource not found') => {
  throw new AppError(ErrorCode.NOT_FOUND, message, HTTP_STATUS.NOT_FOUND);
};

export const throwRateLimit = (message: string = 'Rate limit exceeded') => {
  throw new AppError(ErrorCode.RATE_LIMITED, message, HTTP_STATUS.TOO_MANY_REQUESTS);
};

export const throwValidationError = (message: string, details?: Record<string, any>) => {
  throw new AppError(ErrorCode.VALIDATION_ERROR, message, HTTP_STATUS.BAD_REQUEST, details);
};

export const throwExternalAPIError = (message: string, details?: Record<string, any>) => {
  throw new AppError(ErrorCode.EXTERNAL_API_ERROR, message, HTTP_STATUS.SERVICE_UNAVAILABLE, details);
};

export const throwGenerationFailed = (message: string, details?: Record<string, any>) => {
  throw new AppError(ErrorCode.GENERATION_FAILED, message, HTTP_STATUS.INTERNAL_SERVER_ERROR, details);
};