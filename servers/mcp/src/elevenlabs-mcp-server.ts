/**
 * ElevenLabs-compatible MCP Server
 * Simple MCP server that wraps our existing REST API for ElevenLabs integration
 */

import express from 'express';
import axios from 'axios';
import { winstonLogger } from './simple-logger';

const app = express();

// Enable JSON parsing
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

// MCP tool definitions
const mcpTools = [
  {
    name: 'compose_music',
    description: 'Generate new music tracks with AI',
    inputSchema: {
      type: 'object',
      properties: {
        prompt: { type: 'string', description: 'Musical prompt for generation' },
        mood: { type: 'string', description: 'Musical mood (optional)' },
        bpm: { type: 'number', description: 'Beats per minute (optional)' },
        bars: { type: 'number', description: 'Number of bars (optional)' }
      },
      required: ['prompt']
    }
  },
  {
    name: 'edit_music_section',
    description: 'Edit specific sections of existing tracks',
    inputSchema: {
      type: 'object',
      properties: {
        trackId: { type: 'string', description: 'Track to edit' },
        bars: {
          type: 'object',
          properties: {
            start: { type: 'number' },
            end: { type: 'number' }
          },
          description: 'Bar range to edit'
        },
        action: { type: 'string', description: 'Edit action to perform' }
      },
      required: ['trackId', 'bars', 'action']
    }
  },
  {
    name: 'generate_sfx',
    description: 'Generate sound effects',
    inputSchema: {
      type: 'object',
      properties: {
        prompt: { type: 'string', description: 'Sound effect prompt' },
        duration: { type: 'number', description: 'Duration in seconds (optional)' }
      },
      required: ['prompt']
    }
  },
  {
    name: 'mixdown',
    description: 'Mix and export final tracks',
    inputSchema: {
      type: 'object',
      properties: {
        trackId: { type: 'string', description: 'Track to mixdown' },
        format: { type: 'string', description: 'Output format (optional)' }
      },
      required: ['trackId']
    }
  },
  {
    name: 'manage_session',
    description: 'Manage conversation sessions',
    inputSchema: {
      type: 'object',
      properties: {
        action: { type: 'string', description: 'Session action' },
        agentId: { type: 'string', description: 'Agent ID (optional)' }
      },
      required: ['action']
    }
  }
];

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

// Server-Sent Events endpoint for notifications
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

// MCP protocol handler
app.post('/', async (req, res) => {
  try {
    const { jsonrpc, id, method, params } = req.body;

    winstonLogger.info('MCP request received', {
      method,
      id,
      paramsKeys: params ? Object.keys(params) : [],
    });

    // Handle MCP methods
    switch (method) {
      case 'initialize':
        res.json({
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion: '2024-11-05',
            capabilities: {
              tools: {}
            },
            serverInfo: {
              name: 'djbuddy-mcp-server',
              version: '1.0.0'
            }
          }
        });
        break;

      case 'tools/list':
        res.json({
          jsonrpc: '2.0',
          id,
          result: {
            tools: mcpTools
          }
        });
        break;

      case 'tools/call':
        const { name, arguments: args } = params;
        const result = await callTool(name, args);

        res.json({
          jsonrpc: '2.0',
          id,
          result: {
            content: [
              {
                type: 'text',
                text: typeof result === 'string' ? result : JSON.stringify(result, null, 2)
              }
            ]
          }
        });
        break;

      default:
        res.status(400).json({
          jsonrpc: '2.0',
          id,
          error: {
            code: -32601,
            message: 'Method not found',
            data: method
          }
        });
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    winstonLogger.error('MCP request failed', {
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
        data: errorMessage
      }
    });
  }
});

// Helper function to call our existing REST API
async function callTool(toolName: string, args: any): Promise<any> {
  const baseUrl = process.env.MCP_BASE_URL || 'http://localhost:3001';

  try {
    // Map tool names to REST endpoints
    const endpointMap: { [key: string]: string } = {
      'compose_music': '/api/mcp/compose-music',
      'edit_music_section': '/api/mcp/edit-music-section',
      'generate_sfx': '/api/mcp/generate-sfx',
      'mixdown': '/api/mcp/mixdown',
      'manage_session': '/api/mcp/manage-session'
    };

    const endpoint = endpointMap[toolName];
    if (!endpoint) {
      throw new Error(`Unknown tool: ${toolName}`);
    }

    winstonLogger.info('Calling internal REST API', {
      toolName,
      endpoint,
      baseUrl
    });

    // Transform parameters if needed for specific tools
    let transformedArgs = { ...args };

    if (toolName === 'compose_music') {
      // Add default values for required parameters
      transformedArgs = {
        prompt: args.prompt,
        vocals: false,
        intensity: 5,
        bars: args.bars || 8,
        bpm: args.bpm,
        mood: args.mood,
        style: args.style
      };
    } else if (toolName === 'edit_music_section') {
      // Transform bar format
      transformedArgs = {
        trackId: args.trackId,
        action: args.action,
        preserveStructure: false,
        bars: {
          from: args.bars?.start || 0,
          to: args.bars?.end || 4
        }
      };
    } else if (toolName === 'generate_sfx') {
      // Add default values
      transformedArgs = {
        prompt: args.prompt,
        complexity: 'medium',
        loop: false,
        seconds: args.duration || 5
      };
    } else if (toolName === 'mixdown') {
      // Add default values
      transformedArgs = {
        trackId: args.trackId,
        format: args.format || 'mp3',
        quality: 'medium',
        normalize: true
      };
    }

    const response = await axios.post(`${baseUrl}${endpoint}`, transformedArgs, {
      timeout: 60000, // 60 second timeout
      headers: {
        'Content-Type': 'application/json'
      }
    });

    return response.data;
  } catch (error) {
    winstonLogger.error('Internal API call failed', {
      toolName,
      error: error instanceof Error ? error.message : 'Unknown error'
    });

    if (axios.isAxiosError(error)) {
      throw new Error(`API call failed: ${error.response?.status} - ${error.response?.data?.error?.message || error.message}`);
    }

    throw error;
  }
}

// Tools list endpoint (for debugging)
app.get('/tools', (req, res) => {
  res.json({
    tools: mcpTools
  });
});

// Initialize endpoint (for debugging)
app.get('/initialize', (req, res) => {
  res.json({
    protocolVersion: '2024-11-05',
    capabilities: {
      tools: {}
    },
    serverInfo: {
      name: 'djbuddy-mcp-server',
      version: '1.0.0'
    }
  });
});

// Root endpoint with server info
app.get('/', (req, res) => {
  res.json({
    service: 'DJ Buddy MCP Server',
    version: '1.0.0',
    protocol: 'MCP',
    transport: 'http-streamable',
    capabilities: ['tools'],
    tools: mcpTools.map(t => ({ name: t.name, description: t.description })),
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