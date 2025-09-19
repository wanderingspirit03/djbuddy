/**
 * Logger Configuration
 * Winston-based logging with structured output
 */

import winston from 'winston';
import { logConfig, serverConfig } from '../config/environment';

// Custom log format
const logFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.printf(({ timestamp, level, message, requestId, ...meta }) => {
    return JSON.stringify({
      timestamp,
      level,
      message,
      requestId,
      ...meta
    });
  })
);

// Create logger instance
export const logger = winston.createLogger({
  level: logConfig.level,
  format: logFormat,
  defaultMeta: { service: 'djbuddy-mcp' },
  transports: [
    // Console transport for development
    new winston.transports.Console({
      format: serverConfig.nodeEnv === 'development'
        ? winston.format.combine(
            winston.format.colorize(),
            winston.format.simple()
          )
        : logFormat
    }),

    // File transports for production
    ...(serverConfig.nodeEnv === 'production' ? [
      new winston.transports.File({
        filename: 'logs/error.log',
        level: 'error'
      }),
      new winston.transports.File({
        filename: 'logs/combined.log'
      })
    ] : [])
  ]
});

// Request logger helper
export const logRequest = (req: any, res: any, next: any) => {
  const startTime = Date.now();
  const requestId = req.headers['x-request-id'] || generateRequestId();

  // Add request ID to request object
  req.requestId = requestId;

  logger.info('Request started', {
    requestId,
    method: req.method,
    url: req.url,
    userAgent: req.headers['user-agent'],
    ip: req.ip
  });

  // Log response when finished
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    logger.info('Request completed', {
      requestId,
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration,
      contentLength: res.get('content-length')
    });
  });

  next();
};

// Error logger helper
export const logError = (error: Error, context?: Record<string, any>) => {
  logger.error('Application error', {
    error: {
      name: error.name,
      message: error.message,
      stack: error.stack
    },
    ...context
  });
};

// Audit logger for security events
export const logAudit = (event: string, context: Record<string, any>) => {
  logger.info('Audit event', {
    event,
    ...context,
    timestamp: new Date().toISOString()
  });
};

// Generate unique request ID
function generateRequestId(): string {
  return Math.random().toString(36).substring(2, 15) +
         Math.random().toString(36).substring(2, 15);
}