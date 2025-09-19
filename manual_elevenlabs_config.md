# ElevenLabs MCP Integration Configuration Guide

This guide provides step-by-step instructions to configure your ElevenLabs conversational AI agent to connect to your MCP (Model Context Protocol) server.

## Configuration Details

**Your Setup:**
- **ElevenLabs API Key:** `sk_f2be1443e4be2554e0dfeadedbe0e946bb7e51347629a8df`
- **Agent ID:** `agent_9001k5c7ty80e8482j6xd3swzf26`
- **MCP Server URL:** `http://localhost:3001/elevenlabs-mcp`
- **Available Tools:** compose_music, edit_music_section, generate_sfx, mixdown, manage_session

## Automated Configuration Scripts

### Option 1: Shell Script (Recommended)
```bash
# Make script executable and run
chmod +x configure_elevenlabs_mcp.sh
./configure_elevenlabs_mcp.sh configure
```

### Option 2: Python Script
```bash
# Create virtual environment and install dependencies
python3 -m venv venv
source venv/bin/activate
pip install requests
python3 elevenlabs_mcp_config.py configure
```

## Manual Configuration Steps

If you prefer to configure manually using curl commands:

### Step 1: Test MCP Server Connection
```bash
curl -s http://localhost:3001/elevenlabs-mcp
```

### Step 2: Create MCP Server Configuration
```bash
curl -X POST "https://api.elevenlabs.io/v1/convai/mcp-servers" \
  -H "xi-api-key: sk_f2be1443e4be2554e0dfeadedbe0e946bb7e51347629a8df" \
  -H "Content-Type: application/json" \
  -d '{
    "config": {
      "url": "http://localhost:3001/elevenlabs-mcp",
      "name": "DJ Buddy Music Production MCP",
      "description": "MCP server providing music composition, editing, sound effects generation, and audio production tools for DJ Buddy application"
    }
  }'
```

**Expected Response:**
```json
{
  "mcp_server_id": "mcp_server_xxxxxxxxxxxxx",
  "config": {
    "url": "http://localhost:3001/elevenlabs-mcp",
    "name": "DJ Buddy Music Production MCP",
    "description": "..."
  }
}
```

**Important:** Save the `mcp_server_id` from the response for the next steps.

### Step 3: List Available Tools
```bash
# Replace {mcp_server_id} with the ID from Step 2
curl -X GET "https://api.elevenlabs.io/v1/convai/mcp-servers/{mcp_server_id}/tools" \
  -H "xi-api-key: sk_f2be1443e4be2554e0dfeadedbe0e946bb7e51347629a8df"
```

### Step 4: Configure Tool Approval Policy
```bash
# Replace {mcp_server_id} with the ID from Step 2
curl -X POST "https://api.elevenlabs.io/v1/convai/mcp-servers/{mcp_server_id}/approval-policies" \
  -H "xi-api-key: sk_f2be1443e4be2554e0dfeadedbe0e946bb7e51347629a8df" \
  -H "Content-Type: application/json" \
  -d '{
    "approval_policy": {
      "mode": "always_ask"
    }
  }'
```

**Approval Modes:**
- `always_ask`: Maximum security - asks permission for each tool use (Recommended)
- `fine_grained`: Individual tool-level approval settings
- `no_approval`: Tools run automatically without approval

### Step 5: Update Agent with MCP Server
```bash
curl -X PATCH "https://api.elevenlabs.io/v1/convai/agents/agent_9001k5c7ty80e8482j6xd3swzf26" \
  -H "xi-api-key: sk_f2be1443e4be2554e0dfeadedbe0e946bb7e51347629a8df" \
  -H "Content-Type: application/json" \
  -d '{
    "mcp_server_ids": ["{mcp_server_id}"]
  }'
```

### Step 6: Verify Configuration
```bash
# List all MCP servers
curl -X GET "https://api.elevenlabs.io/v1/convai/mcp-servers" \
  -H "xi-api-key: sk_f2be1443e4be2554e0dfeadedbe0e946bb7e51347629a8df"

# Get agent details
curl -X GET "https://api.elevenlabs.io/v1/convai/agents/agent_9001k5c7ty80e8482j6xd3swzf26" \
  -H "xi-api-key: sk_f2be1443e4be2554e0dfeadedbe0e946bb7e51347629a8df"
```

## Testing the Integration

### 1. Test via ElevenLabs Dashboard
1. Go to [ElevenLabs MCP Integrations Dashboard](https://elevenlabs.io/app/agents/integrations)
2. You should see your "DJ Buddy Music Production MCP" server listed
3. Click on it to view available tools: `compose_music`, `edit_music_section`, `generate_sfx`, `mixdown`, `manage_session`

### 2. Test via Agent Conversation
1. Start a conversation with your agent (agent_9001k5c7ty80e8482j6xd3swzf26)
2. Ask the agent to help with music production tasks
3. The agent should be able to access and use the MCP tools (with approval prompts if configured)

### Example Test Prompts:
- "Can you help me compose a new music track?"
- "I need to generate some sound effects for my project"
- "Can you mix down these audio files for me?"

## Environment Variables (Optional)

You can set these environment variables for easier script usage:

```bash
export ELEVENLABS_API_KEY="sk_f2be1443e4be2554e0dfeadedbe0e946bb7e51347629a8df"
export ELEVENLABS_AGENT_ID="agent_9001k5c7ty80e8482j6xd3swzf26"
export MCP_SERVER_URL="http://localhost:3001/elevenlabs-mcp"
```

## Troubleshooting

### Common Issues:

1. **"Cannot connect to MCP server"**
   - Ensure your MCP server is running on `localhost:3001`
   - Check if the `/elevenlabs-mcp` endpoint is accessible

2. **"Invalid API key"**
   - Verify your ElevenLabs API key is correct
   - Ensure the key has proper permissions for agent management

3. **"Agent not found"**
   - Confirm the agent ID `agent_9001k5c7ty80e8482j6xd3swzf26` exists in your workspace

4. **"Tools not appearing"**
   - Check that your MCP server implements the proper MCP protocol
   - Verify the server returns tools in the expected format

### Debug Commands:

```bash
# Test MCP server directly
curl -v http://localhost:3001/elevenlabs-mcp

# Check ElevenLabs API connectivity
curl -X GET "https://api.elevenlabs.io/v1/user" \
  -H "xi-api-key: sk_f2be1443e4be2554e0dfeadedbe0e946bb7e51347629a8df"
```

## Security Considerations

1. **Tool Approval**: We recommend using "always_ask" mode for maximum security
2. **API Key Security**: Store your API key securely and never commit it to version control
3. **MCP Server Security**: Ensure your MCP server validates requests and handles data securely
4. **Network Security**: Consider using HTTPS for production MCP servers

## Next Steps

After successful configuration:

1. **Test all tools**: Try each of the 5 available MCP tools
2. **Fine-tune approvals**: Adjust tool approval settings based on your security needs
3. **Monitor usage**: Check ElevenLabs dashboard for tool usage analytics
4. **Scale deployment**: Consider deploying your MCP server to a production environment

## Support Resources

- [ElevenLabs MCP Documentation](https://elevenlabs.io/docs/agents-platform/customization/mcp)
- [Model Context Protocol Specification](https://modelcontextprotocol.io/)
- [ElevenLabs API Documentation](https://elevenlabs.io/docs/api-reference)