/**
 * MCP Routes
 * API endpoints for executing MCP tools
 */

import { Router } from 'express';
import { asyncHandler, createApiError } from '../middleware/error-handler';
import { McpErrorCode } from '../shared';
import { winstonLogger } from '../middleware/logger';
import {
  APIResponse,
  MCPToolName,
  MCPToolParams,
  MCPToolResponse
} from '../shared';

// Import actual tool implementations
import { composeMusicTool } from '../tools/composeMusicTool';
import { generateSfxTool } from '../tools/generateSfxTool';
import { editMusicSectionTool } from '../tools/editMusicSectionTool';
import { mixdownTool } from '../tools/mixdownTool';
import { manageSessionTool } from '../tools/manageSessionTool';

// Tool definitions - simplified for now
const mcpToolDefinitions = [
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
    }
  },
  {
    name: 'edit_music_section',
    description: 'Edit specific sections of existing tracks',
    inputSchema: {
      type: 'object',
      properties: {
        trackId: { type: 'string', description: 'Track to edit' },
        bars: { type: 'object', description: 'Bar range to edit' },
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
        duration: { type: 'number', description: 'Duration in seconds' }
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
        format: { type: 'string', description: 'Output format' }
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
        agentId: { type: 'string', description: 'Agent ID' }
      },
      required: ['action']
    }
  }
];

const router = Router();

/**
 * GET /api/mcp/tools
 * List all available MCP tools
 */
router.get('/tools', asyncHandler(async (req, res) => {
  winstonLogger.info('Listing MCP tools', { requestId: (req as any).requestId });

  const response: APIResponse = {
    success: true,
    data: {
      tools: mcpToolDefinitions.map(tool => ({
        name: tool.name,
        description: tool.description,
        inputSchema: tool.inputSchema
      }))
    },
    timestamp: new Date().toISOString(),
    requestId: (req as any).requestId
  };

  res.json(response);
}));

/**
 * POST /api/mcp/tools/:toolName
 * Execute a specific MCP tool
 */
router.post('/tools/:toolName', asyncHandler(async (req, res) => {
  const { toolName } = req.params;
  const params = req.body;

  winstonLogger.info('Executing MCP tool', {
    requestId: (req as any).requestId,
    toolName,
    paramsKeys: Object.keys(params)
  });

  // Check if tool exists
  const tool = mcpToolDefinitions.find(t => t.name === toolName);
  if (!tool) {
    throw createApiError(`Tool not found: ${toolName}`, 404, McpErrorCode.INVALID_TOOL_CALL);
  }

  // Execute the actual tool based on tool name
  let result: any;

  try {
    switch (toolName) {
      case 'compose_music':
      case 'compose-music':
        result = await composeMusicTool.execute(params, (req as any).requestId);
        break;

      case 'generate_sfx':
      case 'generate-sfx':
        result = await generateSfxTool.execute(params, (req as any).requestId);
        break;

      case 'edit_music_section':
      case 'edit-music-section':
        result = await editMusicSectionTool.execute(params, (req as any).requestId);
        break;

      case 'mixdown':
        result = await mixdownTool.execute(params, (req as any).requestId);
        break;

      case 'manage_session':
      case 'manage-session':
        result = await manageSessionTool.execute(params, (req as any).requestId);
        break;

      default:
        throw createApiError(`Tool not implemented: ${toolName}`, 501, McpErrorCode.INVALID_TOOL_CALL);
    }
  } catch (error) {
    winstonLogger.error('Tool execution failed', {
      requestId: (req as any).requestId,
      toolName,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }

  const response: APIResponse<MCPToolResponse> = {
    success: true,
    data: result,
    timestamp: new Date().toISOString(),
    requestId: (req as any).requestId
  };

  res.json(response);
}));

// Additional convenience endpoints for direct tool access

/**
 * POST /api/mcp/compose-music
 * Direct endpoint for music composition
 */
router.post('/compose-music', asyncHandler(async (req, res) => {
  const params = req.body;
  const requestId = (req as any).requestId;

  winstonLogger.info('Direct music composition request', {
    requestId,
    paramsKeys: Object.keys(params)
  });

  try {
    const result = await composeMusicTool.execute(params, requestId);

    const response: APIResponse = {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
      requestId
    };

    res.json(response);
  } catch (error) {
    winstonLogger.error('Direct music composition failed', {
      requestId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}));

/**
 * POST /api/mcp/generate-sfx
 * Direct endpoint for SFX generation
 */
router.post('/generate-sfx', asyncHandler(async (req, res) => {
  const params = req.body;
  const requestId = (req as any).requestId;

  winstonLogger.info('Direct SFX generation request', {
    requestId,
    paramsKeys: Object.keys(params)
  });

  try {
    const result = await generateSfxTool.execute(params, requestId);

    const response: APIResponse = {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
      requestId
    };

    res.json(response);
  } catch (error) {
    winstonLogger.error('Direct SFX generation failed', {
      requestId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}));

/**
 * POST /api/mcp/edit-music-section
 * Direct endpoint for music editing
 */
router.post('/edit-music-section', asyncHandler(async (req, res) => {
  const params = req.body;
  const requestId = (req as any).requestId;

  winstonLogger.info('Direct music edit request', {
    requestId,
    trackId: params.trackId,
    action: params.action
  });

  try {
    const result = await editMusicSectionTool.execute(params, requestId);

    const response: APIResponse = {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
      requestId
    };

    res.json(response);
  } catch (error) {
    winstonLogger.error('Direct music edit failed', {
      requestId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}));

/**
 * POST /api/mcp/mixdown
 * Direct endpoint for mixdown
 */
router.post('/mixdown', asyncHandler(async (req, res) => {
  const params = req.body;
  const requestId = (req as any).requestId;

  winstonLogger.info('Direct mixdown request', {
    requestId,
    trackId: params.trackId,
    format: params.format
  });

  try {
    const result = await mixdownTool.execute(params, requestId);

    const response: APIResponse = {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
      requestId
    };

    res.json(response);
  } catch (error) {
    winstonLogger.error('Direct mixdown failed', {
      requestId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}));

/**
 * POST /api/mcp/manage-session
 * Direct endpoint for session management
 */
router.post('/manage-session', asyncHandler(async (req, res) => {
  const params = req.body;
  const requestId = (req as any).requestId;

  winstonLogger.info('Direct session management request', {
    requestId,
    action: params.action,
    agentId: params.agentId
  });

  try {
    const result = await manageSessionTool.execute(params, requestId);

    const response: APIResponse = {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
      requestId
    };

    res.json(response);
  } catch (error) {
    winstonLogger.error('Direct session management failed', {
      requestId,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}));

/**
 * GET /api/mcp/tools/:toolName/schema
 * Get the input schema for a specific tool
 */
router.get('/tools/:toolName/schema', asyncHandler(async (req, res) => {
  const { toolName } = req.params;

  const toolDefinition = mcpToolDefinitions.find(tool => tool.name === toolName);
  if (!toolDefinition) {
    throw createApiError(`Tool not found: ${toolName}`, 404, McpErrorCode.INVALID_TOOL_CALL);
  }

  const response: APIResponse = {
    success: true,
    data: {
      name: toolDefinition.name,
      description: toolDefinition.description,
      inputSchema: toolDefinition.inputSchema
    },
    timestamp: new Date().toISOString(),
    requestId: (req as any).requestId
  };

  res.json(response);
}));

export { router as mcpRoutes };