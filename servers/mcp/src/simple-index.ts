// Simple standalone MCP server for DJ Buddy
import './config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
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

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    data: {
      service: 'DJ Buddy MCP Server',
      version: '1.0.0',
      status: 'healthy',
      timestamp: new Date().toISOString()
    }
  });
});

// Simple API endpoints for MCP tools (stubbed for standalone deployment)
app.post('/api/mcp/compose-music', (req, res) => {
  const { prompt, mood, bpm, bars, vocals, intensity, style } = req.body;

  // Mock response for now - in production this would call ElevenLabs API
  res.json({
    success: true,
    data: {
      trackId: `track_${Date.now()}`,
      prompt,
      status: 'completed',
      audioUrl: `https://example.com/mock-audio-${Date.now()}.mp3`,
      duration: (bars || 8) * (60 / (bpm || 120)) * 4, // rough duration calculation
      metadata: {
        mood,
        bpm: bpm || 120,
        bars: bars || 8,
        vocals: vocals || false,
        intensity: intensity || 5,
        style
      }
    }
  });
});

app.post('/api/mcp/edit-music-section', (req, res) => {
  const { trackId, action, bars, preserveStructure } = req.body;

  res.json({
    success: true,
    data: {
      trackId,
      action,
      editedBars: bars,
      status: 'completed',
      audioUrl: `https://example.com/mock-edited-audio-${Date.now()}.mp3`,
      preserveStructure: preserveStructure || false
    }
  });
});

app.post('/api/mcp/generate-sfx', (req, res) => {
  const { prompt, complexity, loop, seconds } = req.body;

  res.json({
    success: true,
    data: {
      sfxId: `sfx_${Date.now()}`,
      prompt,
      audioUrl: `https://example.com/mock-sfx-${Date.now()}.wav`,
      duration: seconds || 5,
      complexity: complexity || 'medium',
      loop: loop || false,
      status: 'completed'
    }
  });
});

app.post('/api/mcp/mixdown', (req, res) => {
  const { trackId, format, quality, normalize, stems } = req.body;

  res.json({
    success: true,
    data: {
      trackId,
      format: format || 'mp3',
      quality: quality || 'medium',
      normalize: normalize !== false,
      downloadUrl: `https://example.com/mock-mixdown-${Date.now()}.${format || 'mp3'}`,
      fileSize: 5242880, // 5MB mock
      duration: 180, // 3 minutes mock
      expiresAt: Date.now() + (24 * 60 * 60 * 1000), // 24 hours
      stems: stems || []
    }
  });
});

app.post('/api/mcp/manage-session', (req, res) => {
  const { action, agentId, participantName } = req.body;

  if (action === 'start') {
    res.json({
      success: true,
      data: {
        action: 'start',
        sessionId: `session_${Date.now()}`,
        agentId: agentId || process.env.CONVERSATION_AGENT_ID,
        participantName,
        signedUrl: `wss://api.elevenlabs.io/v1/convai/conversation?agent_id=${agentId}&mock=true`,
        expiresAt: Date.now() + (60 * 60 * 1000) // 1 hour
      }
    });
  } else if (action === 'status') {
    res.json({
      success: true,
      data: {
        action: 'status',
        status: 'active',
        sessionId: `session_${Date.now()}`,
        agentId: agentId || process.env.CONVERSATION_AGENT_ID,
        participantName
      }
    });
  } else if (action === 'end') {
    res.json({
      success: true,
      data: {
        action: 'end',
        status: 'ended',
        sessionId: `session_${Date.now()}`,
        agentId: agentId || process.env.CONVERSATION_AGENT_ID
      }
    });
  } else {
    res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_ACTION',
        message: 'Invalid session action. Must be start, status, or end.'
      }
    });
  }
});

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
        mcpElevenLabs: '/mcp',
        composeMusic: '/api/mcp/compose-music',
        editMusicSection: '/api/mcp/edit-music-section',
        generateSfx: '/api/mcp/generate-sfx',
        mixdown: '/api/mcp/mixdown',
        manageSession: '/api/mcp/manage-session'
      }
    },
    timestamp: new Date().toISOString()
  });
});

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