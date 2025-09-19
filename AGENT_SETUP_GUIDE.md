# DJ Buddy ElevenLabs Agent Setup Guide

This guide will walk you through setting up the DJ Buddy conversational AI agent with complete MCP (Model Context Protocol) integration for music generation.

## 🎯 Overview

DJ Buddy is an AI music production teacher that guides users through creating electronic music tracks using a structured 5-step process:

1. **Drums** → Establish rhythmic foundation
2. **Bass** → Add low-end complement
3. **Melody** → Create memorable hooks
4. **Riser** → Build excitement and tension
5. **Energy Tweaking** → Final polish and character

The agent integrates with our custom MCP server to access 5 specialized music generation tools.

## 📋 Prerequisites

- Node.js 18+ installed
- ElevenLabs account with API access
- Agent ID: `agent_9001k5c7ty80e8482j6xd3swzf26`
- API Key: `sk_f2be1443e4be2554e0dfeadedbe0e946bb7e51347629a8df`

## 🚀 Quick Setup

### Step 1: Install Dependencies
```bash
# From project root
npm install
```

### Step 2: Start MCP Server
```bash
# Start the music generation server
npm run dev:server

# Or manually:
cd servers/mcp
npm install
npm start
```

The server should be running on `http://localhost:3001`

### Step 2.5: Setup Public Tunnel (For ElevenLabs Integration)

For ElevenLabs agent integration, the MCP server needs to be publicly accessible. We use cloudflared tunnel for secure public access:

```bash
# Install cloudflared (if not already installed)
# macOS:
brew install cloudflare/cloudflare/cloudflared

# Create tunnel (in a new terminal)
cloudflared tunnel --url http://localhost:3001
```

This will output a public URL like:
```
https://ace-contributed-vista-homeland.trycloudflare.com
```

**Important**: Keep this tunnel running throughout your session. Copy the URL for the next step.

### Step 3: Test MCP Tools
```bash
# Test all 5 MCP tools
npm run test:mcp-tools
```

Expected output:
```
🧪 MCP Tools Testing Script
============================

=== Testing MCP Server Health ===
✅ MCP Server is healthy

=== Listing Available Tools ===
✅ Available tools:
   1. compose_music: Generate new music tracks with AI
   2. generate_sfx: Create sound effects with precise timing
   3. edit_music_section: Modify specific sections of tracks
   4. manage_session: Handle conversation lifecycle
   5. mixdown: Export final compositions

=== Testing All MCP Tools ===
✅ compose_music succeeded
✅ generate_sfx succeeded
✅ edit_music_section succeeded
✅ manage_session succeeded
✅ mixdown succeeded

🎉 All tools are working correctly!
```

### Step 4: Configure Agent

**Before running the configuration**, update the tunnel URL in the configuration script:

1. Edit `scripts/configure-elevenlabs-agent.js`
2. Update the `MCP_SERVER_URL` to your tunnel URL:
```javascript
const MCP_SERVER_URL = 'https://ace-contributed-vista-homeland.trycloudflare.com';
```

Then run the configuration:
```bash
# Configure the ElevenLabs agent
npm run configure:agent
```

Expected output:
```
🎵 DJ Buddy Agent Configuration Script
=====================================

=== Testing MCP Server Connectivity ===
✅ MCP Server is healthy

=== Updating Agent Configuration ===
✅ Agent configuration updated successfully!

🎉 Agent configuration completed successfully!
```

### Step 5: Test the Agent

1. Go to [ElevenLabs Agents Platform](https://elevenlabs.io/app/agents)
2. Find your agent: `agent_9001k5c7ty80e8482j6xd3swzf26`
3. Start a conversation
4. Test the teaching flow:
   - "I want to create a house track"
   - "Let's start with energetic drums"
   - "Add a deep bassline"
   - "Create a bright melody"
   - "Add an intense riser"
   - "Make it more club-ready"

## 🔒 Security & Public Exposure

When using cloudflared tunnel, your MCP server becomes publicly accessible. The server includes several security measures:

### Built-in Security Features

1. **Rate Limiting**: 100 requests per 15 minutes per IP
2. **CORS Protection**: Only allows requests from:
   - ElevenLabs domains (`*.elevenlabs.io`)
   - Cloudflare tunnel domains (`*.trycloudflare.com`)
   - Local development (`localhost`)
3. **Request Size Limits**: Maximum 10MB per request
4. **Security Headers**: Helmet.js provides comprehensive security headers
5. **Input Validation**: All API endpoints validate request format and content

### Security Best Practices

- **Monitor Usage**: Check server logs regularly for unusual activity
- **Tunnel Lifecycle**: Stop the tunnel when not in use
- **API Key Protection**: Never share your ElevenLabs API key
- **Server Updates**: Keep dependencies updated for security patches

### Current Tunnel URL

```
https://ace-contributed-vista-homeland.trycloudflare.com
```

**Note**: This is a temporary tunnel URL. For production use, consider setting up a named cloudflared tunnel with a custom domain.

## 🔧 Detailed Configuration

### Agent System Prompt

The agent uses a comprehensive system prompt that defines:

- **Teaching Personality**: Enthusiastic, patient, encouraging
- **5-Step Methodology**: Structured approach to music creation
- **Tool Usage Guidelines**: When and how to use each MCP tool
- **Conversation Flow**: Rules for maintaining teaching structure
- **Error Handling**: Graceful handling of tool failures

### MCP Tools Integration

#### 1. `compose_music`
```json
{
  "prompt": "Energetic house drums with punchy kick",
  "mood": "energetic",
  "bpm": 128,
  "key": "C major",
  "bars": 8,
  "vocals": false
}
```

#### 2. `generate_sfx`
```json
{
  "prompt": "Rising atmospheric sweep",
  "seconds": 3,
  "style": "electronic",
  "complexity": "moderate"
}
```

#### 3. `edit_music_section`
```json
{
  "trackId": "track-123",
  "bars": {"from": 1, "to": 4},
  "action": "modify_intensity",
  "intensity": 0.8
}
```

#### 4. `manage_session`
```json
{
  "action": "start",
  "agentId": "agent_9001k5c7ty80e8482j6xd3swzf26",
  "participantName": "User"
}
```

#### 5. `mixdown`
```json
{
  "trackId": "track-123",
  "stems": ["drums", "bass", "melody"],
  "format": "wav"
}
```

### Voice & Audio Settings

- **Voice**: Brian (nPczCjzI2devNBz1zQrb) - Clear and friendly
- **Model**: eleven_turbo_v2_5 - Fast response times
- **ASR**: Deepgram - Accurate speech recognition
- **Format**: PCM 16kHz - High quality audio

## 🧪 Testing & Validation

### Manual Testing Checklist

**Basic Functionality:**
- [ ] Agent responds with DJ Buddy personality
- [ ] Mentions the 5-step process
- [ ] Asks about musical preferences

**Step 1 - Drums:**
- [ ] Offers drum style choices
- [ ] Uses `compose_music` tool for drums
- [ ] Generates 8-bar drum loop
- [ ] Explains the rhythmic foundation concept

**Step 2 - Bass:**
- [ ] Builds on established drums
- [ ] Offers bass style options
- [ ] Uses `compose_music` with drums + bass
- [ ] Explains rhythm section partnership

**Step 3 - Melody:**
- [ ] Focuses on memorable elements
- [ ] Offers melodic style choices
- [ ] Uses `compose_music` for full arrangement
- [ ] Explains melody as the "hook"

**Step 4 - Riser:**
- [ ] Introduces tension concept
- [ ] Uses `generate_sfx` for riser creation
- [ ] Explains build-up and release
- [ ] Connects to dance floor experience

**Step 5 - Final Polish:**
- [ ] Reviews complete track
- [ ] Uses `edit_music_section` for tweaks
- [ ] Uses `mixdown` for final track
- [ ] Celebrates completion

**Session Management:**
- [ ] Uses `manage_session` at start
- [ ] Tracks progress through steps
- [ ] Maintains context across conversation
- [ ] Handles interruptions gracefully

### Automated Testing

Run the tool test suite:
```bash
npm run test:mcp-tools
```

This verifies:
- MCP server connectivity
- All 5 tools respond correctly
- Tool schemas are valid
- Basic functionality works

## 🔍 Troubleshooting

### Common Issues

#### MCP Server Not Running
```
❌ Failed to connect to MCP server: ECONNREFUSED
```
**Solution:**
```bash
cd servers/mcp
npm install
npm start
```

#### API Authentication Error
```
❌ API request failed: 401 - Unauthorized
```
**Solution:** Verify API key in the configuration script

#### Agent Not Found
```
❌ API request failed: 404 - Agent not found
```
**Solution:** Verify agent ID exists in your ElevenLabs account

#### Tool Not Available
```
❌ Tool 'compose_music' not found
```
**Solution:**
1. Check MCP server logs
2. Verify tool endpoints are working
3. Run `npm run test:mcp-tools`

### Debug Commands

Test individual components:
```bash
# Test MCP server health (local)
curl http://localhost:3001/api/health

# Test MCP server health (tunnel)
curl https://ace-contributed-vista-homeland.trycloudflare.com/api/health

# List available tools (tunnel)
curl https://ace-contributed-vista-homeland.trycloudflare.com/api/mcp/tools

# Test compose_music tool (tunnel)
curl -X POST https://ace-contributed-vista-homeland.trycloudflare.com/api/mcp/tools/compose_music \
  -H "Content-Type: application/json" \
  -d '{"prompt": "house drums", "bpm": 128, "bars": 8}'

# Get agent config
curl https://api.elevenlabs.io/v1/convai/agents/agent_9001k5c7ty80e8482j6xd3swzf26 \
  -H "xi-api-key: sk_f2be1443e4be2554e0dfeadedbe0e946bb7e51347629a8df"
```

## 📁 File Structure

```
djbuddy/
├── scripts/
│   ├── configure-elevenlabs-agent.cjs    # Main config script
│   ├── test-mcp-tools.cjs               # Tool testing script
│   └── README-agent-configuration.md     # Detailed config docs
├── servers/mcp/                          # MCP server implementation
│   ├── src/tools/                        # Tool implementations
│   ├── src/services/                     # Agent config service
│   └── package.json
├── packages/shared/                       # Shared types
│   └── src/types/elevenlabs.ts           # ElevenLabs types
├── .env.example                          # Environment template
├── AGENT_SETUP_GUIDE.md                 # This file
└── package.json                          # Root package config
```

## 🎉 Success Criteria

Your agent is successfully configured when:

1. **✅ All MCP tools pass tests** (`npm run test:mcp-tools`)
2. **✅ Agent configuration script succeeds** (`npm run configure:agent`)
3. **✅ Agent responds as DJ Buddy** in ElevenLabs platform
4. **✅ Teaching flow works** through all 5 steps
5. **✅ Music generation tools work** in conversation
6. **✅ Session management** tracks progress correctly

## 🚀 Next Steps

After successful setup:

1. **User Testing**: Have real users test the complete teaching flow
2. **Feedback Integration**: Collect feedback on teaching effectiveness
3. **Prompt Refinement**: Adjust system prompt based on user interactions
4. **Tool Enhancement**: Add more MCP tools for expanded functionality
5. **Performance Monitoring**: Track conversation quality and tool usage

## 📚 Additional Resources

- [ElevenLabs Agents Platform Docs](https://elevenlabs.io/docs/agents-platform)
- [Model Context Protocol Specification](https://modelcontextprotocol.io/)
- [DJ Buddy Project Documentation](./README.md)
- [MCP Server Implementation](./servers/mcp/README.md)

## 💬 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review MCP server logs: `servers/mcp/logs/`
3. Test individual tools: `npm run test:mcp-tools`
4. Verify ElevenLabs API access and agent permissions