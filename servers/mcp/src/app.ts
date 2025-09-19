/**
 * Express Application Setup
 * Configures middleware, routes, and error handling
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { serverConfig, securityConfig } from './config/environment';
import { winstonLogger } from './middleware/logger';
import { errorHandler } from './middleware/error-handler';
import { APIResponse } from '../shared';

// Import routes
import { conversationRoutes } from './routes/conversation';
import { healthRoutes } from './routes/health';
import { mcpRoutes } from './routes/mcp';

/**
 * Create and configure Express application
 */
export const createApp = (): express.Application => {
  const app = express();

  // Trust proxy for accurate IP addresses
  app.set('trust proxy', 1);

  // Security middleware
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'", "https://api.elevenlabs.io"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'", "https:"],
        frameSrc: ["'none'"]
      }
    },
    crossOriginEmbedderPolicy: false,
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true
    }
  }));

  // CORS configuration
  app.use(cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin) return callback(null, true);

      if (securityConfig.allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      winstonLogger.warn('CORS blocked request', { origin });
      callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Origin',
      'X-Requested-With',
      'Content-Type',
      'Accept',
      'Authorization',
      'X-API-Key',
      'X-Request-ID'
    ],
    exposedHeaders: ['X-RateLimit-Limit', 'X-RateLimit-Remaining', 'X-RateLimit-Reset']
  }));

  // Body parsing middleware
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Basic request ID middleware
  app.use((req, res, next) => {
    (req as any).requestId = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    next();
  });

  // API routes
  app.use('/api/health', healthRoutes);
  app.use('/api/conversation', conversationRoutes);
  app.use('/api/mcp', mcpRoutes);

  // Root endpoint
  app.get('/', (req, res) => {
    const response: APIResponse = {
      success: true,
      data: {
        service: 'DJ Buddy MCP Server',
        version: '1.0.0',
        status: 'healthy',
        endpoints: {
          health: '/api/health',
          conversation: '/api/conversation',
          mcp: '/api/mcp'
        }
      },
      timestamp: new Date().toISOString()
    };

    res.json(response);
  });

  // Handle 404 errors
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: `Route ${req.method} ${req.path} not found`
      },
      timestamp: new Date().toISOString()
    });
  });

  // Global error handler (must be last)
  app.use(errorHandler);

  return app;
};

/**
 * Start the Express server
 */
export const startServer = (app: express.Application): void => {
  const server = app.listen(serverConfig.port, serverConfig.host, () => {
    winstonLogger.info('Server started', {
      port: serverConfig.port,
      host: serverConfig.host,
      nodeEnv: serverConfig.nodeEnv,
      pid: process.pid
    });
  });

  // Graceful shutdown
  const gracefulShutdown = () => {
    winstonLogger.info('Received shutdown signal, closing server gracefully...');
    server.close(() => {
      winstonLogger.info('Server closed successfully');
      process.exit(0);
    });

    // Force close after 30 seconds
    setTimeout(() => {
      winstonLogger.error('Forced shutdown after timeout');
      process.exit(1);
    }, 30000);
  };

  process.on('SIGTERM', gracefulShutdown);
  process.on('SIGINT', gracefulShutdown);

  // Handle uncaught exceptions
  process.on('uncaughtException', (error) => {
    winstonLogger.error('Uncaught exception', { error: error.message, stack: error.stack });
    process.exit(1);
  });

  process.on('unhandledRejection', (reason, promise) => {
    winstonLogger.error('Unhandled rejection', { reason, promise });
    process.exit(1);
  });
};