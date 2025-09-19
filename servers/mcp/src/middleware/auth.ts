/**
 * Authentication Middleware
 * Handles API key validation and OAuth Resource Server pattern
 */

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { securityConfig } from '../config/environment';
import { logger, logAudit } from '../utils/logger';
import { APIResponse, ErrorCode, AuthContext } from '../shared';
import { HTTP_STATUS } from '../shared';

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      auth?: AuthContext;
      requestId?: string;
    }
  }
}

/**
 * API Key Authentication Middleware
 * Validates ElevenLabs API key from x-api-key header
 */
export const apiKeyAuth = (req: Request, res: Response, next: NextFunction) => {
  const apiKey = req.headers['x-api-key'] as string;

  if (!apiKey) {
    logAudit('auth_failed', {
      requestId: req.requestId,
      reason: 'missing_api_key',
      ip: req.ip,
      userAgent: req.headers['user-agent']
    });

    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      error: {
        code: ErrorCode.UNAUTHORIZED,
        message: 'API key required'
      },
      timestamp: new Date().toISOString()
    } as APIResponse);
  }

  // Validate API key format (basic validation)
  if (!isValidApiKeyFormat(apiKey)) {
    logAudit('auth_failed', {
      requestId: req.requestId,
      reason: 'invalid_api_key_format',
      ip: req.ip
    });

    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      error: {
        code: ErrorCode.UNAUTHORIZED,
        message: 'Invalid API key format'
      },
      timestamp: new Date().toISOString()
    } as APIResponse);
  }

  // Set auth context
  req.auth = {
    apiKey,
    permissions: ['music:generate', 'sfx:generate', 'conversation:manage']
  };

  logAudit('auth_success', {
    requestId: req.requestId,
    ip: req.ip
  });

  next();
};

/**
 * JWT Token Authentication Middleware
 * For internal service-to-service communication
 */
export const jwtAuth = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null;

  if (!token) {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      error: {
        code: ErrorCode.UNAUTHORIZED,
        message: 'JWT token required'
      },
      timestamp: new Date().toISOString()
    } as APIResponse);
  }

  try {
    const decoded = jwt.verify(token, securityConfig.jwtSecret) as any;

    req.auth = {
      apiKey: '',
      userId: decoded.userId,
      sessionId: decoded.sessionId,
      permissions: decoded.permissions || []
    };

    next();
  } catch (error) {
    logAudit('jwt_auth_failed', {
      requestId: req.requestId,
      error: error instanceof Error ? error.message : 'Unknown error',
      ip: req.ip
    });

    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      error: {
        code: ErrorCode.UNAUTHORIZED,
        message: 'Invalid or expired token'
      },
      timestamp: new Date().toISOString()
    } as APIResponse);
  }
};

/**
 * Permission Check Middleware
 * Validates that the authenticated user has required permissions
 */
export const requirePermission = (permission: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.auth) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: {
          code: ErrorCode.UNAUTHORIZED,
          message: 'Authentication required'
        },
        timestamp: new Date().toISOString()
      } as APIResponse);
    }

    if (!req.auth.permissions.includes(permission)) {
      logAudit('permission_denied', {
        requestId: req.requestId,
        requiredPermission: permission,
        userPermissions: req.auth.permissions,
        userId: req.auth.userId
      });

      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: {
          code: ErrorCode.FORBIDDEN,
          message: `Permission required: ${permission}`
        },
        timestamp: new Date().toISOString()
      } as APIResponse);
    }

    next();
  };
};

/**
 * Validate API key format
 */
function isValidApiKeyFormat(apiKey: string): boolean {
  // ElevenLabs API keys typically start with 'sk-' and are 32+ characters
  return apiKey.startsWith('sk-') && apiKey.length >= 32;
}

/**
 * Generate JWT token for internal use
 */
export const generateJWT = (payload: {
  userId?: string;
  sessionId?: string;
  permissions?: string[];
}): string => {
  return jwt.sign(payload, securityConfig.jwtSecret, {
    expiresIn: '2h',
    issuer: 'djbuddy-mcp',
    audience: 'djbuddy-services'
  });
};