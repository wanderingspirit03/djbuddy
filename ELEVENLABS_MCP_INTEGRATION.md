# ElevenLabs MCP Integration Guide

## Overview

This guide details how to integrate DJ Buddy's MCP server with ElevenLabs agents so that your DJ Buddy agent can access and use the music generation tools during conversations.

## What We've Implemented

### 1. MCP-Compatible Server
- **File**: `/servers/mcp/src/elevenlabs-mcp-server.ts`
- **Endpoint**: `http://localhost:3001/elevenlabs-mcp`
- **Transport**: HTTP Streamable (compatible with ElevenLabs)
- **Protocol**: MCP 2024-11-05

### 2. Available Tools
The MCP server exposes 5 music generation tools:

1. **compose_music** - Generate new music tracks with AI
2. **edit_music_section** - Edit specific sections of existing tracks
3. **generate_sfx** - Generate sound effects
4. **mixdown** - Mix and export final tracks
5. **manage_session** - Manage conversation sessions

### 3. Server Endpoints
- Main MCP endpoint: `POST /elevenlabs-mcp/`
- Health check: `GET /elevenlabs-mcp/health`
- Tools list: `GET /elevenlabs-mcp/tools`
- SSE notifications: `GET /elevenlabs-mcp/sse`
- Initialize: `GET /elevenlabs-mcp/initialize`

## Configuration Steps

### Step 1: Start Your MCP Server
```bash
cd servers/mcp
npm install
npm run dev
```

The server will start on `http://localhost:3001` with the MCP endpoint at `/elevenlabs-mcp`.

### Step 2: Make Server Accessible to ElevenLabs

#### Option A: Local Development with ngrok (Recommended for Testing)
```bash
# Install ngrok if you haven't already
brew install ngrok

# Expose your local server
ngrok http 3001
```

This gives you a public URL like `https://abc123.ngrok.io`. Your MCP endpoint will be:
`https://abc123.ngrok.io/elevenlabs-mcp`

#### Option B: Deploy to Production
Deploy your server to a cloud provider (Vercel, Railway, etc.) and use the production URL.

### Step 3: Add MCP Server to ElevenLabs

1. **Navigate to MCP Integrations**:
   - Go to [ElevenLabs MCP Integrations Dashboard](https://elevenlabs.io/app/agents/integrations)
   - Click "Add Custom MCP Server"

2. **Configure the MCP Server**:
   - **Name**: `DJ Buddy MCP Server`
   - **Description**: `MCP server with access to DJ Buddy's music generation tools`
   - **Server URL**: `https://your-ngrok-url.ngrok.io/elevenlabs-mcp` (or your production URL)
   - **Secret Token**: Leave empty (no authentication required for now)
   - **HTTP Headers**: Leave empty

3. **Click "Add Integration"**:
   - ElevenLabs will test the connection and list available tools
   - You should see all 5 tools: compose_music, edit_music_section, generate_sfx, mixdown, manage_session

### Step 4: Configure Your Agent

1. **Edit Your DJ Buddy Agent**:
   - Go to your agent: `agent_9001k5c7ty80e8482j6xd3swzf26`
   - Navigate to the "Tools" or "Integrations" section

2. **Add the MCP Server**:
   - Select the "DJ Buddy MCP Server" you just created
   - Configure tool approval settings (recommend "Always Ask" for testing)

3. **Configure Tool Approval**:
   - **Always Ask**: Maximum security, requests permission for each tool use
   - **Fine-Grained**: Configure per-tool (recommended for production)
   - **No Approval**: Auto-execute all tools (use with caution)

### Step 5: Test the Integration

#### Test 1: Verify Server Connection
```bash
# Test health endpoint
curl https://your-ngrok-url.ngrok.io/elevenlabs-mcp/health

# Test tools listing
curl https://your-ngrok-url.ngrok.io/elevenlabs-mcp/tools
```

#### Test 2: Test MCP Protocol
```bash
# Test MCP initialization
curl -X POST https://your-ngrok-url.ngrok.io/elevenlabs-mcp/ \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "initialize",
    "params": {
      "protocolVersion": "2024-11-05",
      "capabilities": {"tools": {}},
      "clientInfo": {"name": "ElevenLabs", "version": "1.0.0"}
    }
  }'

# Test tools listing via MCP
curl -X POST https://your-ngrok-url.ngrok.io/elevenlabs-mcp/ \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 2,
    "method": "tools/list",
    "params": {}
  }'
```

#### Test 3: Test Tool Execution
```bash
# Test music composition
curl -X POST https://your-ngrok-url.ngrok.io/elevenlabs-mcp/ \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 3,
    "method": "tools/call",
    "params": {
      "name": "compose_music",
      "arguments": {
        "prompt": "upbeat electronic dance music",
        "bpm": 128,
        "bars": 8
      }
    }
  }'
```

#### Test 4: Conversation Test
Start a conversation with your DJ Buddy agent and ask it to:
- "Create a new electronic dance track"
- "Generate a drum sound effect"
- "Mix down the track"

The agent should request permission to use the MCP tools and execute them.

## Environment Variables

Make sure these environment variables are set in your MCP server:

```env
# ElevenLabs API Configuration
ELEVENLABS_API_KEY=sk_f2be1443e4be2554e0dfeadedbe0e946bb7e51347629a8df
CONVERSATION_AGENT_ID=agent_9001k5c7ty80e8482j6xd3swzf26

# Server Configuration
PORT=3001
NODE_ENV=development

# Optional: Base URL for internal API calls (defaults to http://localhost:3001)
MCP_BASE_URL=http://localhost:3001
```

## Troubleshooting

### Common Issues

1. **Connection Failed**:
   - Ensure your server is running and accessible
   - Check firewall settings
   - Verify the URL is correct

2. **Tools Not Listed**:
   - Check server logs for errors
   - Verify MCP protocol implementation
   - Test the `/tools` endpoint directly

3. **Tool Execution Fails**:
   - Check that internal API endpoints are working
   - Verify parameter transformation is correct
   - Check logs for error details

4. **Timeout Issues**:
   - Increase timeout settings in the MCP server
   - Check network connectivity
   - Verify server performance

### Debugging Commands

```bash
# Check server status
curl https://your-ngrok-url.ngrok.io/elevenlabs-mcp/

# View real-time logs
npm run dev

# Test internal API directly
curl -X POST http://localhost:3001/api/mcp/compose-music \
  -H "Content-Type: application/json" \
  -d '{"prompt": "test track", "vocals": false, "intensity": 5, "bars": 8}'
```

## Security Considerations

1. **Authentication**: Currently no authentication is required. For production, consider adding API key authentication.

2. **Rate Limiting**: The server includes rate limiting. Adjust as needed for your usage.

3. **CORS**: Configured to allow ElevenLabs domains. Verify this meets your security requirements.

4. **Tool Approval**: Use "Always Ask" or "Fine-Grained" approval modes to maintain control over tool execution.

## Next Steps

1. Test the integration thoroughly in a development environment
2. Deploy to production when ready
3. Configure appropriate security settings
4. Monitor usage and performance
5. Adjust tool parameters as needed

The DJ Buddy agent should now be able to access all music generation capabilities through the MCP integration!