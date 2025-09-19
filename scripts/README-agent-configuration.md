# DJ Buddy ElevenLabs Agent Configuration

This document explains how to configure the DJ Buddy conversational AI agent using the ElevenLabs Agents Platform with MCP (Model Context Protocol) integration.

## Overview

The DJ Buddy agent is designed to be a friendly, knowledgeable music production teacher that guides users through creating their first electronic music track using a structured 5-step process:

1. **Drums** - Establish the rhythmic foundation
2. **Bass** - Add low-end that complements the drums
3. **Melody** - Create the memorable melodic element
4. **Riser** - Add excitement and dynamic build-ups
5. **Energy Tweaking** - Fine-tune the overall energy and vibe

## Agent Configuration

### Agent Details
- **Agent ID**: `agent_9001k5c7ty80e8482j6xd3swzf26`
- **API Key**: `sk_f2be1443e4be2554e0dfeadedbe0e946bb7e51347629a8df`
- **MCP Server**: `http://localhost:3001`
- **Voice**: Brian (nPczCjzI2devNBz1zQrb) - Clear and friendly

### MCP Tools Available
The agent has access to 5 specialized music generation tools:

1. **`compose_music`** - Generate new music tracks with specific parameters
   - Used for drums, bass, melody creation
   - Supports BPM, key, mood, bars, and other musical parameters

2. **`generate_sfx`** - Create sound effects and transitions
   - Used for risers, sweeps, impacts
   - Supports duration, style, complexity controls

3. **`edit_music_section`** - Modify specific sections of existing tracks
   - Bar-level precision editing
   - Instrument-specific modifications

4. **`manage_session`** - Handle conversation lifecycle and progress tracking
   - Track user progress through the 5 teaching steps
   - Maintain session state and context

5. **`mixdown`** - Export final compositions
   - Combine multiple tracks and stems
   - Create polished final tracks for download

## Setup Instructions

### Prerequisites
1. Node.js 18+ installed
2. DJ Buddy MCP server running on localhost:3001
3. ElevenLabs API access with the provided credentials

### Step 1: Start the MCP Server
```bash
# From the project root
cd servers/mcp
npm install
npm start
```

The MCP server should be running on `http://localhost:3001` and provide a health endpoint.

### Step 2: Configure the Agent
```bash
# From the project root
npm run configure:agent

# Or directly:
node scripts/configure-elevenlabs-agent.cjs
```

### Step 3: Verify Configuration
The script will:
1. Test MCP server connectivity
2. List available MCP tools
3. Get current agent configuration
4. Update the agent with new settings
5. Verify the configuration was applied

## Configuration Script Details

### What the Script Does
1. **MCP Server Health Check**: Verifies the MCP server is running and accessible
2. **Tool Discovery**: Lists all available MCP tools and their descriptions
3. **Agent Update**: Applies the comprehensive system prompt and MCP integration
4. **Verification**: Confirms the configuration was successfully applied

### Key Configuration Elements

#### System Prompt
The agent uses a comprehensive system prompt that defines:
- Teaching personality (enthusiastic, patient, encouraging)
- 5-step teaching methodology
- Tool usage guidelines for each step
- Conversation flow rules
- Response style guidelines
- Error handling strategies

#### MCP Integration
```json
{
  "tools": [
    {
      "type": "mcp",
      "mcp_servers": [
        {
          "url": "http://localhost:3001",
          "name": "djbuddy-mcp",
          "description": "DJ Buddy MCP server with music generation and teaching tools"
        }
      ]
    }
  ]
}
```

#### Voice & Audio Settings
- **Voice**: Brian (nPczCjzI2devNBz1zQrb) for clear, friendly delivery
- **Model**: eleven_turbo_v2_5 for fast response times
- **ASR**: Deepgram for accurate speech recognition
- **Turn Detection**: Server-side VAD with optimized thresholds

## Testing the Configuration

### 1. ElevenLabs Platform Testing
1. Go to the ElevenLabs Agents platform
2. Navigate to your agent (ID: `agent_9001k5c7ty80e8482j6xd3swzf26`)
3. Start a conversation
4. Verify the agent responds as DJ Buddy with music teaching personality

### 2. MCP Tool Testing
Test each tool through conversation:

**Drums Step**: "I want to create energetic house drums"
- Agent should use `compose_music` tool with drum-focused parameters

**Bass Step**: "Add a deep rolling bassline"
- Agent should use `compose_music` with both drums and bass

**Melody Step**: "Create a bright, uplifting melody"
- Agent should use `compose_music` including melody elements

**Riser Step**: "Add an intense riser for excitement"
- Agent should use `generate_sfx` tool for riser creation

**Final Polish**: "Let's make it more club-ready"
- Agent should use `edit_music_section` or `mixdown` tools

### 3. Session Management Testing
- Start a new conversation to test `manage_session` tool
- Verify the agent tracks progress through the 5 steps
- Check that session state is maintained

## Troubleshooting

### Common Issues

#### MCP Server Connection Failed
```
❌ Failed to connect to MCP server: ECONNREFUSED
```
**Solution**: Make sure the MCP server is running:
```bash
cd servers/mcp && npm start
```

#### API Authentication Error
```
❌ API request failed: 401 - Unauthorized
```
**Solution**: Verify the API key is correct and has proper permissions

#### Agent Not Found
```
❌ API request failed: 404 - Agent not found
```
**Solution**: Verify the agent ID is correct and exists in your ElevenLabs account

#### Tool Not Available
```
❌ Tool 'compose_music' not found
```
**Solution**: Check that the MCP server is properly exposing all tools at `/mcp/tools`

### Verification Commands

Test MCP server directly:
```bash
# Health check
curl http://localhost:3001/health

# List tools
curl http://localhost:3001/mcp/tools

# Test tool (example)
curl -X POST http://localhost:3001/mcp/tools/compose_music \
  -H "Content-Type: application/json" \
  -d '{"prompt": "energetic house drums", "bpm": 128, "bars": 8}'
```

## Advanced Configuration

### Customizing the System Prompt
Edit the `SYSTEM_PROMPT` constant in the configuration script to modify:
- Teaching personality
- Step-by-step process
- Tool usage guidelines
- Response style

### Adjusting Voice Settings
Modify the `tts` configuration in `agentConfig` to change:
- Voice ID (try different ElevenLabs voices)
- Model (eleven_turbo_v2_5, eleven_multilingual_v2)
- Output format
- Speed and other voice parameters

### MCP Server Configuration
Update the MCP server URL or add additional MCP servers:
```json
"mcp_servers": [
  {
    "url": "http://localhost:3001",
    "name": "djbuddy-mcp"
  },
  {
    "url": "http://localhost:3002",
    "name": "additional-tools"
  }
]
```

## Support

For issues with:
- **ElevenLabs Agent Platform**: Check ElevenLabs documentation
- **MCP Server**: Check server logs in `servers/mcp/logs/`
- **Configuration Script**: Review script output and error messages
- **Tool Integration**: Test individual tools via direct API calls

## Next Steps

After successful configuration:
1. Test the complete teaching flow with a real user
2. Monitor conversation quality and tool usage
3. Adjust system prompt based on user feedback
4. Consider adding additional MCP tools for expanded functionality