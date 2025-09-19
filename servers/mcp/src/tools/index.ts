/**
 * MCP Tools Index
 * Exports all MCP tool definitions and handlers
 */

import { MCPToolDefinition, MCPToolName } from '../shared';

// Tool definitions for MCP server
export const mcpToolDefinitions: MCPToolDefinition[] = [
  {
    name: MCPToolName.COMPOSE_MUSIC,
    description: 'Generate new music tracks with AI using prompts, mood, BPM, and key parameters',
    inputSchema: {
      type: 'object',
      properties: {
        prompt: {
          type: 'string',
          description: 'Text description of the music to generate',
          minLength: 1,
          maxLength: 2000
        },
        mood: {
          type: 'string',
          description: 'Musical mood (e.g., energetic, relaxed, dark, uplifting)',
          examples: ['energetic', 'relaxed', 'dark', 'uplifting', 'mysterious']
        },
        bpm: {
          type: 'number',
          description: 'Beats per minute (60-200)',
          minimum: 60,
          maximum: 200
        },
        key: {
          type: 'string',
          description: 'Musical key (e.g., C major, A minor)',
          examples: ['C major', 'A minor', 'D major', 'F# minor']
        },
        bars: {
          type: 'number',
          description: 'Number of bars to generate (4-32)',
          minimum: 4,
          maximum: 32,
          default: 8
        },
        seed: {
          type: 'number',
          description: 'Random seed for reproducible generation'
        },
        vocals: {
          type: 'boolean',
          description: 'Include vocals in the generated music',
          default: false
        }
      },
      required: ['prompt']
    }
  },

  {
    name: MCPToolName.EDIT_MUSIC_SECTION,
    description: 'Modify specific sections of existing music tracks at bar-level precision',
    inputSchema: {
      type: 'object',
      properties: {
        trackId: {
          type: 'string',
          description: 'ID of the track to edit',
          minLength: 1
        },
        bars: {
          type: 'object',
          description: 'Bar range to edit',
          properties: {
            from: {
              type: 'number',
              description: 'Starting bar number',
              minimum: 1
            },
            to: {
              type: 'number',
              description: 'Ending bar number',
              minimum: 1
            }
          },
          required: ['from', 'to']
        },
        action: {
          type: 'string',
          description: 'Action to perform on the section',
          examples: ['replace', 'add_layer', 'remove_instrument', 'modify_intensity']
        },
        instrument: {
          type: 'string',
          description: 'Specific instrument to target',
          examples: ['drums', 'bass', 'lead', 'pad', 'melody']
        },
        intensity: {
          type: 'number',
          description: 'Intensity level (0.0-1.0)',
          minimum: 0,
          maximum: 1
        },
        melody: {
          type: 'string',
          description: 'Melody description for the section'
        }
      },
      required: ['trackId', 'bars', 'action']
    }
  },

  {
    name: MCPToolName.GENERATE_SFX,
    description: 'Create sound effects with precise timing control for music production',
    inputSchema: {
      type: 'object',
      properties: {
        prompt: {
          type: 'string',
          description: 'Description of the sound effect to generate',
          minLength: 1,
          maxLength: 1000
        },
        seconds: {
          type: 'number',
          description: 'Duration in seconds (0.1-30)',
          minimum: 0.1,
          maximum: 30
        },
        style: {
          type: 'string',
          description: 'Style of the sound effect',
          examples: ['cinematic', 'electronic', 'ambient', 'impact', 'transition']
        },
        complexity: {
          type: 'string',
          description: 'Complexity level of the sound',
          enum: ['simple', 'moderate', 'complex']
        },
        loop: {
          type: 'boolean',
          description: 'Whether the sound effect should loop seamlessly',
          default: false
        }
      },
      required: ['prompt']
    }
  },

  {
    name: MCPToolName.MIXDOWN,
    description: 'Export final compositions by mixing multiple tracks and stems',
    inputSchema: {
      type: 'object',
      properties: {
        trackId: {
          type: 'string',
          description: 'Primary track ID to mixdown',
          minLength: 1
        },
        stems: {
          type: 'array',
          description: 'Additional stem IDs to include in mixdown',
          items: {
            type: 'string',
            minLength: 1
          }
        },
        format: {
          type: 'string',
          description: 'Output audio format',
          enum: ['wav', 'mp3'],
          default: 'wav'
        }
      },
      required: ['trackId']
    }
  },

  {
    name: MCPToolName.MANAGE_SESSION,
    description: 'Handle conversation lifecycle and session management',
    inputSchema: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          description: 'Session action to perform',
          enum: ['start', 'end', 'status']
        },
        agentId: {
          type: 'string',
          description: 'ElevenLabs agent ID for conversation'
        },
        participantName: {
          type: 'string',
          description: 'Optional participant name for the session'
        }
      },
      required: ['action']
    }
  }
];

// Export individual tool names for convenience
export {
  MCPToolName
} from '../shared';