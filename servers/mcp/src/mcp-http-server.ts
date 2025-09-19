/**
 * HTTP Server for MCP using Streamable HTTP Transport
 * Compatible with ElevenLabs MCP integration
 */

import express from 'express';
import { createMcpServer } from './mcp-server';
import { winstonLogger } from './middleware/logger';

const app = express();

// Enable JSON parsing for MCP requests
app.use(express.json());

// CORS headers for ElevenLabs
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  next();
});

// Create MCP server instance
const mcpServer = createMcpServer();

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'DJ Buddy MCP Server',
    version: '1.0.0',
    transport: 'http-streamable',
    timestamp: new Date().toISOString(),
  });
});

// MCP Server-Sent Events endpoint (for notifications)
app.get('/sse', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': '*',
  });

  // Send initial connection event
  res.write('event: connected\n');
  res.write('data: {"type": "connected", "timestamp": "' + new Date().toISOString() + '"}\n\n');

  // Keep connection alive with periodic heartbeat
  const heartbeat = setInterval(() => {
    res.write('event: heartbeat\n');
    res.write('data: {"type": "heartbeat", "timestamp": "' + new Date().toISOString() + '"}\n\n');
  }, 30000);

  // Clean up on client disconnect
  req.on('close', () => {
    clearInterval(heartbeat);
    winstonLogger.info('SSE client disconnected');
  });

  winstonLogger.info('SSE client connected');
});

// Main MCP HTTP endpoint
app.post('/', async (req, res) => {
  try {
    winstonLogger.info('MCP HTTP request received', {
      method: req.body?.method,
      id: req.body?.id,
    });

    // Handle MCP request through the server
    const response = await mcpServer.handleRequest(req.body);

    winstonLogger.info('MCP HTTP request completed', {
      method: req.body?.method,
      id: req.body?.id,
      success: !response.error,
    });

    res.json(response);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    winstonLogger.error('MCP HTTP request failed', {
      method: req.body?.method,
      id: req.body?.id,
      error: errorMessage,
    });

    res.status(500).json({
      jsonrpc: '2.0',
      id: req.body?.id || null,
      error: {
        code: -32603,
        message: 'Internal error',
        data: errorMessage,
      },
    });
  }
});

// Initialize MCP server
app.get('/initialize', async (req, res) => {
  try {
    // Send initialization request to MCP server
    const initResponse = await mcpServer.handleRequest({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2024-11-05',
        capabilities: {
          tools: {},
        },
        clientInfo: {
          name: 'ElevenLabs',
          version: '1.0.0',
        },
      },
    });

    res.json(initResponse);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    winstonLogger.error('MCP initialization failed', { error: errorMessage });

    res.status(500).json({
      error: 'Initialization failed',
      message: errorMessage,
    });
  }
});

// List tools endpoint (for debugging)
app.get('/tools', async (req, res) => {
  try {
    const toolsResponse = await mcpServer.handleRequest({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/list',
      params: {},
    });

    res.json(toolsResponse);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    winstonLogger.error('Failed to list MCP tools', { error: errorMessage });

    res.status(500).json({
      error: 'Failed to list tools',
      message: errorMessage,
    });
  }
});

// Root endpoint with server info
app.get('/', (req, res) => {
  res.json({
    service: 'DJ Buddy MCP Server',
    version: '1.0.0',
    protocol: 'MCP',
    transport: 'http-streamable',
    capabilities: ['tools'],
    endpoints: {
      mcp: 'POST /',
      sse: 'GET /sse',
      health: 'GET /health',
      initialize: 'GET /initialize',
      tools: 'GET /tools',
    },
    timestamp: new Date().toISOString(),
  });
});

export default app;