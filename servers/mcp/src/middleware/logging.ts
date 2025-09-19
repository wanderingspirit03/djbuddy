import winston from 'winston';
import { Request, Response, NextFunction } from 'express';

/**
 * Configure Winston logger
 */
export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'djbuddy-mcp-server' },
  transports: [
    // Write all logs with importance level of `error` or less to `error.log`
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    // Write all logs with importance level of `info` or less to `combined.log`
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

// If we're not in production, also log to the console
if (process.env.NODE_ENV !== 'production') {
  logger.add(
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    })
  );
}

/**
 * Request logging middleware
 */
export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();

  // Log request start
  logger.info('Request started', {
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    requestId: req.id || Math.random().toString(36).substr(2, 9),
  });

  // Override res.end to log when request completes
  const originalEnd = res.end;
  res.end = function (chunk?: any, encoding?: any) {
    const duration = Date.now() - start;

    logger.info('Request completed', {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration,
      ip: req.ip,
      requestId: req.id,
    });

    // Call the original end method
    originalEnd.call(res, chunk, encoding);
  };

  next();
};

/**
 * Log ElevenLabs API calls
 */
export const logElevenLabsCall = (
  endpoint: string,
  params: any,
  response: any,
  duration: number
) => {
  logger.info('ElevenLabs API call', {
    endpoint,
    params: {
      ...params,
      // Never log the actual API key
      apiKey: params.apiKey ? '[REDACTED]' : undefined,
    },
    responseStatus: response.status,
    duration,
    timestamp: new Date().toISOString(),
  });
};

/**
 * Log errors with context
 */
export const logError = (error: Error, context?: any) => {
  logger.error('Application error', {
    error: {
      message: error.message,
      stack: error.stack,
      name: error.name,
    },
    context,
    timestamp: new Date().toISOString(),
  });
};

/**
 * Log conversation events
 */
export const logConversationEvent = (
  event: string,
  conversationId: string,
  details?: any
) => {
  logger.info('Conversation event', {
    event,
    conversationId,
    details,
    timestamp: new Date().toISOString(),
  });
};

/**
 * Log MCP tool usage
 */
export const logMCPToolUsage = (
  toolName: string,
  params: any,
  result: any,
  duration: number
) => {
  logger.info('MCP tool used', {
    tool: toolName,
    params: {
      ...params,
      // Redact sensitive data
      apiKey: params.apiKey ? '[REDACTED]' : undefined,
    },
    resultSize: JSON.stringify(result).length,
    duration,
    timestamp: new Date().toISOString(),
  });
};

export default logger;