// Load environment variables first
import './config';

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createLogger } from 'winston';
import { logger } from './middleware/logger';
import { errorHandler } from './middleware/error-handler';
import { conversationRoutes } from './routes/conversation';
import { musicRoutes } from './routes/music';
import { healthRoutes } from './routes/health';
import { mcpRoutes } from './routes/mcp';
import { audioRoutes } from './routes/audio';
import elevenLabsMcpServer from './elevenlabs-mcp-server';

const app = express();
const port = process.env.PORT || 3001;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://api.elevenlabs.io", "wss://api.elevenlabs.io"],
      mediaSrc: ["'self'", "https:"],
    },
  },
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS configuration
const corsOrigins = process.env.CORS_ORIGINS?.split(',') || [
  'http://localhost:3000',
  'https://*.elevenlabs.io',
  'https://api.elevenlabs.io',
  'https://playground.ai.cloudflare.com',
  'https://*.trycloudflare.com'
];
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, or ElevenLabs MCP calls)
    if (!origin) return callback(null, true);

    // Check exact matches
    if (corsOrigins.includes(origin)) return callback(null, true);

    // Check wildcard patterns
    for (const allowedOrigin of corsOrigins) {
      if (allowedOrigin.includes('*')) {
        const pattern = allowedOrigin.replace(/\*/g, '.*');
        const regex = new RegExp(`^${pattern}$`);
        if (regex.test(origin)) return callback(null, true);
      }
    }

    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key', 'User-Agent'],
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW || '900000'), // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX || '100'), // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
app.use(logger);

// API routes
app.use('/api/health', healthRoutes);
app.use('/api/conversation', conversationRoutes);
app.use('/api/music', musicRoutes);
app.use('/api/mcp', mcpRoutes);
app.use('/api/audio', audioRoutes);

// ElevenLabs MCP Server (HTTP Streamable Transport) - ElevenLabs expects /mcp endpoint
app.use('/mcp', elevenLabsMcpServer);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    data: {
      service: 'DJ Buddy MCP Server',
      version: '1.0.0',
      status: 'healthy',
      endpoints: {
        health: '/api/health',
        conversation: '/api/conversation',
        music: '/api/music',
        mcp: '/api/mcp',
        mcpElevenLabs: '/mcp',
        elevenLabsMcp: '/elevenlabs-mcp'
      }
    },
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'Endpoint not found',
    },
    metadata: {
      requestId: req.headers['x-request-id'] || 'unknown',
      timestamp: Date.now(),
    },
  });
});

// Start server
const server = app.listen(port, () => {
  console.log(`🎵 DJ Buddy MCP Server running on port ${port}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔑 API Key configured: ${!!process.env.ELEVENLABS_API_KEY}`);
  console.log(`🤖 Agent ID configured: ${!!process.env.CONVERSATION_AGENT_ID}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('🛑 SIGINT received, shutting down gracefully...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

export default app;