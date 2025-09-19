# DJ Buddy MCP Server

A Model Context Protocol (MCP) server for DJ Buddy, providing ElevenLabs integration for AI-powered music production tools.

## Features

- **Compose Music**: Generate new music tracks with AI
- **Edit Music Sections**: Edit specific sections of existing tracks
- **Generate Sound Effects**: Create custom sound effects
- **Mixdown**: Mix and export final tracks
- **Manage Sessions**: Handle conversation sessions with ElevenLabs

## Quick Start

### Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Required variables:
- `ELEVENLABS_API_KEY`: Your ElevenLabs API key
- `CONVERSATION_AGENT_ID`: Your ElevenLabs agent ID
- `PORT`: Server port (default: 3001)

### Local Development

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Start the server
npm start

# Or run in development mode
npm run dev
```

### Railway Deployment

1. Connect your GitHub repository to Railway
2. Set environment variables in Railway dashboard
3. Deploy automatically on push to main branch

## API Endpoints

### MCP Protocol
- `POST /mcp` - MCP protocol handler for ElevenLabs
- `GET /mcp/health` - Health check
- `GET /mcp/tools` - List available tools

### Health Check
- `GET /api/health` - Application health status

### MCP Tools
- `POST /api/mcp/compose-music` - Generate new music
- `POST /api/mcp/edit-music-section` - Edit music sections
- `POST /api/mcp/generate-sfx` - Generate sound effects
- `POST /api/mcp/mixdown` - Mix and export tracks
- `POST /api/mcp/manage-session` - Manage sessions

## MCP Tools

### 1. Compose Music
Generate new music tracks with AI.

**Parameters:**
- `prompt` (string, required): Musical prompt for generation
- `mood` (string, optional): Musical mood
- `bpm` (number, optional): Beats per minute
- `bars` (number, optional): Number of bars

### 2. Edit Music Section
Edit specific sections of existing tracks.

**Parameters:**
- `trackId` (string, required): Track to edit
- `bars` (object, required): Bar range with `start` and `end` properties
- `action` (string, required): Edit action to perform

### 3. Generate SFX
Generate sound effects.

**Parameters:**
- `prompt` (string, required): Sound effect prompt
- `duration` (number, optional): Duration in seconds

### 4. Mixdown
Mix and export final tracks.

**Parameters:**
- `trackId` (string, required): Track to mixdown
- `format` (string, optional): Output format

### 5. Manage Session
Manage conversation sessions.

**Parameters:**
- `action` (string, required): Session action (start, status, end)
- `agentId` (string, optional): Agent ID

## License

Private - DJ Buddy Project