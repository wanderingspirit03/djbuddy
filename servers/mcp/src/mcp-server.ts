/**
 * MCP Server Implementation for DJ Buddy
 * Uses official MCP SDK with HTTP Streamable Transport for ElevenLabs integration
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { winstonLogger } from './middleware/logger';

// Import our tool implementations
import { composeMusicTool } from './tools/composeMusicTool';
import { generateSfxTool } from './tools/generateSfxTool';
import { editMusicSectionTool } from './tools/editMusicSectionTool';
import { mixdownTool } from './tools/mixdownTool';
import { manageSessionTool } from './tools/manageSessionTool';

// Define tool schemas using Zod
const ComposeMusicSchema = z.object({
  prompt: z.string().describe('Musical prompt for generation'),
  mood: z.string().optional().describe('Musical mood'),
  bpm: z.number().optional().describe('Beats per minute'),
  bars: z.number().optional().describe('Number of bars'),
});

const EditMusicSectionSchema = z.object({
  trackId: z.string().describe('Track to edit'),
  bars: z.object({
    start: z.number(),
    end: z.number()
  }).describe('Bar range to edit'),
  action: z.string().describe('Edit action to perform'),
});

const GenerateSfxSchema = z.object({
  prompt: z.string().describe('Sound effect prompt'),
  duration: z.number().optional().describe('Duration in seconds'),
});

const MixdownSchema = z.object({
  trackId: z.string().describe('Track to mixdown'),
  format: z.string().optional().describe('Output format'),
});

const ManageSessionSchema = z.object({
  action: z.string().describe('Session action'),
  agentId: z.string().optional().describe('Agent ID'),
});

// Create MCP Server
export function createMcpServer(): Server {
  const server = new Server(
    {
      name: 'djbuddy-mcp-server',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  // Register tools
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    const tools: Tool[] = [
      {
        name: 'compose_music',
        description: 'Generate new music tracks with AI',
        inputSchema: {
          type: 'object',
          properties: {
            prompt: { type: 'string', description: 'Musical prompt for generation' },
            mood: { type: 'string', description: 'Musical mood' },
            bpm: { type: 'number', description: 'Beats per minute' },
            bars: { type: 'number', description: 'Number of bars' }
          },
          required: ['prompt']
        },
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
        },
      },
      {
        name: 'generate_sfx',
        description: 'Generate sound effects',
        inputSchema: {
          type: 'object',
          properties: {
            prompt: { type: 'string', description: 'Sound effect prompt' },
            duration: { type: 'number', description: 'Duration in seconds' }
          },
          required: ['prompt']
        },
      },
      {
        name: 'mixdown',
        description: 'Mix and export final tracks',
        inputSchema: {
          type: 'object',
          properties: {
            trackId: { type: 'string', description: 'Track to mixdown' },
            format: { type: 'string', description: 'Output format' }
          },
          required: ['trackId']
        },
      },
      {
        name: 'manage_session',
        description: 'Manage conversation sessions',
        inputSchema: {
          type: 'object',
          properties: {
            action: { type: 'string', description: 'Session action' },
            agentId: { type: 'string', description: 'Agent ID' }
          },
          required: ['action']
        },
      },
    ];

    return {
      tools,
    };
  });

  // Handle tool calls
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    const requestId = `mcp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    winstonLogger.info('MCP tool call received', {
      requestId,
      toolName: name,
      argsKeys: args ? Object.keys(args) : [],
    });

    try {
      let result: any;

      switch (name) {
        case 'compose_music': {
          const params = ComposeMusicSchema.parse(args);
          result = await composeMusicTool.execute(params, requestId);
          break;
        }

        case 'edit_music_section': {
          const params = EditMusicSectionSchema.parse(args);
          result = await editMusicSectionTool.execute(params, requestId);
          break;
        }

        case 'generate_sfx': {
          const params = GenerateSfxSchema.parse(args);
          result = await generateSfxTool.execute(params, requestId);
          break;
        }

        case 'mixdown': {
          const params = MixdownSchema.parse(args);
          result = await mixdownTool.execute(params, requestId);
          break;
        }

        case 'manage_session': {
          const params = ManageSessionSchema.parse(args);
          result = await manageSessionTool.execute(params, requestId);
          break;
        }

        default:
          throw new Error(`Unknown tool: ${name}`);
      }

      winstonLogger.info('MCP tool call completed', {
        requestId,
        toolName: name,
        success: true,
      });

      return {
        content: [
          {
            type: 'text',
            text: typeof result === 'string' ? result : JSON.stringify(result, null, 2),
          },
        ],
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';

      winstonLogger.error('MCP tool call failed', {
        requestId,
        toolName: name,
        error: errorMessage,
      });

      return {
        content: [
          {
            type: 'text',
            text: `Error executing ${name}: ${errorMessage}`,
          },
        ],
        isError: true,
      };
    }
  });

  return server;
}