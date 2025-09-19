import { Request, Response, NextFunction } from 'express';
import winston from 'winston';

// Create Winston logger
const winstonLogger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'djbuddy-mcp' },
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});

// If we're not in production, also log to the console
if (process.env.NODE_ENV !== 'production') {
  winstonLogger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

export interface LoggedRequest extends Request {
  requestId: string;
  startTime: number;
}

export const logger = (req: Request, res: Response, next: NextFunction) => {
  const loggedReq = req as LoggedRequest;
  loggedReq.requestId = req.headers['x-request-id'] as string ||
    `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  loggedReq.startTime = Date.now();

  // Log request
  winstonLogger.info('Incoming request', {
    requestId: loggedReq.requestId,
    method: req.method,
    url: req.url,
    userAgent: req.headers['user-agent'],
    ip: req.ip,
    headers: req.headers,
  });

  // Log response when finished
  res.on('finish', () => {
    const duration = Date.now() - loggedReq.startTime;
    const logLevel = res.statusCode >= 400 ? 'error' : 'info';

    winstonLogger.log(logLevel, 'Request completed', {
      requestId: loggedReq.requestId,
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration,
      contentLength: res.get('content-length'),
    });
  });

  // Add request ID to response headers
  res.setHeader('x-request-id', loggedReq.requestId);

  next();
};

export { winstonLogger };