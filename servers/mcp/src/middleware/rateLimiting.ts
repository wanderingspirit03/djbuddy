/**
 * Rate Limiting Middleware
 * Protects API endpoints from abuse
 */

import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';
import { rateLimitConfig } from '../config/environment';
import { logger, logAudit } from '../utils/logger';
import { APIResponse, ErrorCode } from '../shared';
import { HTTP_STATUS, RATE_LIMIT } from '../shared';

/**
 * General API rate limiter
 */
export const apiRateLimit = rateLimit({
  windowMs: rateLimitConfig.windowMs,
  max: rateLimitConfig.maxRequests,
  message: {
    success: false,
    error: {
      code: ErrorCode.RATE_LIMITED,
      message: RATE_LIMIT.MESSAGE
    },
    timestamp: new Date().toISOString()
  } as APIResponse,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => {
    // Use API key if available, otherwise IP
    return req.auth?.apiKey || req.ip;
  },
  handler: (req: Request, res: Response) => {
    logAudit('rate_limit_exceeded', {
      requestId: req.requestId,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      apiKey: req.auth?.apiKey ? 'present' : 'none'
    });

    res.status(HTTP_STATUS.TOO_MANY_REQUESTS).json({
      success: false,
      error: {
        code: ErrorCode.RATE_LIMITED,
        message: RATE_LIMIT.MESSAGE,
        details: {
          windowMs: rateLimitConfig.windowMs,
          maxRequests: rateLimitConfig.maxRequests
        }
      },
      timestamp: new Date().toISOString()
    } as APIResponse);
  }
});

/**
 * Strict rate limiter for expensive operations (music generation)
 */
export const strictRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5, // 5 requests per minute
  message: {
    success: false,
    error: {
      code: ErrorCode.RATE_LIMITED,
      message: 'Too many generation requests. Please wait before trying again.'
    },
    timestamp: new Date().toISOString()
  } as APIResponse,
  keyGenerator: (req: Request) => {
    // Always use API key for music generation rate limiting
    return req.auth?.apiKey || req.ip;
  },
  handler: (req: Request, res: Response) => {
    logAudit('strict_rate_limit_exceeded', {
      requestId: req.requestId,
      ip: req.ip,
      endpoint: req.path,
      apiKey: req.auth?.apiKey ? 'present' : 'none'
    });

    res.status(HTTP_STATUS.TOO_MANY_REQUESTS).json({
      success: false,
      error: {
        code: ErrorCode.RATE_LIMITED,
        message: 'Too many generation requests. Please wait before trying again.',
        details: {
          windowMs: 60 * 1000,
          maxRequests: 5,
          retryAfter: 60
        }
      },
      timestamp: new Date().toISOString()
    } as APIResponse);
  }
});

/**
 * Light rate limiter for conversation tokens
 */
export const tokenRateLimit = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 20, // 20 tokens per 5 minutes
  message: {
    success: false,
    error: {
      code: ErrorCode.RATE_LIMITED,
      message: 'Too many token requests. Please wait before requesting more tokens.'
    },
    timestamp: new Date().toISOString()
  } as APIResponse,
  keyGenerator: (req: Request) => req.ip,
  handler: (req: Request, res: Response) => {
    logAudit('token_rate_limit_exceeded', {
      requestId: req.requestId,
      ip: req.ip
    });

    res.status(HTTP_STATUS.TOO_MANY_REQUESTS).json({
      success: false,
      error: {
        code: ErrorCode.RATE_LIMITED,
        message: 'Too many token requests. Please wait before requesting more tokens.',
        details: {
          windowMs: 5 * 60 * 1000,
          maxRequests: 20,
          retryAfter: 300
        }
      },
      timestamp: new Date().toISOString()
    } as APIResponse);
  }
});