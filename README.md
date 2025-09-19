# DJ Buddy 🎵🤖

An AI-powered music creation companion that guides users through electronic music production using conversational AI and real-time music generation.

## Features

- 🎤 **Voice-Guided Creation**: Conversational AI teaches music production step-by-step
- 🎹 **Real-Time Music Generation**: AI-powered composition using ElevenLabs Music API
- 🔊 **Professional Audio Engine**: Bar-synchronized mixing with crossfades
- 📚 **Beginner Mode**: Gentle introduction to music production concepts
- 🎚️ **4-Slot Mixer**: Dedicated tracks for drums, bass, melody, and sound effects

## Quick Start

### Prerequisites

- Node.js 18+ and npm/yarn
- ElevenLabs API key with Music, Sound Effects, and Conversational AI access

### Installation

1. **Clone and install dependencies**
   ```bash
   git clone <repository-url>
   cd djbuddy
   npm install
   ```

2. **Environment setup**
   ```bash
   # Copy environment template
   cp servers/mcp/.env.example servers/mcp/.env

   # Add your ElevenLabs API key
   echo "ELEVENLABS_API_KEY=your_api_key_here" >> servers/mcp/.env
   ```

3. **Start development servers**
   ```bash
   # Terminal 1: Start MCP server
   npm run dev:server

   # Terminal 2: Start web app
   npm run dev:web
   ```

4. **Open application**
   Navigate to `http://localhost:3000`

## Project Structure

```
djbuddy/
├── apps/
│   └── web/                 # Next.js frontend application
│       ├── src/
│       │   ├── components/  # React components
│       │   ├── hooks/       # Custom React hooks
│       │   ├── lib/         # Utilities and audio engine
│       │   └── pages/       # Next.js pages/API routes
│       └── public/          # Static assets
├── servers/
│   └── mcp/                 # MCP server (ElevenLabs wrapper)
│       ├── src/
│       │   ├── routes/      # API endpoints
│       │   ├── services/    # Business logic
│       │   └── tools/       # MCP tool definitions
│       └── .env             # Environment variables (server-only)
├── packages/
│   └── shared/              # Shared types and utilities
│       ├── types/           # TypeScript definitions
│       └── utils/           # Common utilities
└── docs/                    # Documentation
```

## Development Guide

### Architecture Overview

DJ Buddy uses a monorepo structure with three main components:

1. **Web App** (`apps/web`): Next.js application with WebAudio integration
2. **MCP Server** (`servers/mcp`): Secure API wrapper for ElevenLabs services
3. **Shared Package** (`packages/shared`): Common types and utilities

### Key Technologies

- **Frontend**: Next.js 14, React, TypeScript, WebAudio API
- **Backend**: Node.js, Express, ElevenLabs SDK
- **Audio**: WebAudio API, WebRTC for voice communication
- **Build System**: Turborepo for monorepo management

### Environment Variables

All environment variables are managed server-side for security:

```bash
# servers/mcp/.env
ELEVENLABS_API_KEY=your_api_key_here
NODE_ENV=development
PORT=3001
```

### API Endpoints

#### Conversation Management
- `POST /api/conversation-token` - Generate secure WebRTC tokens
- `GET /api/conversation/status` - Check conversation status

#### Music Generation (MCP Tools)
- `compose_music` - Generate new music tracks
- `edit_music_section` - Modify existing track sections
- `generate_sfx` - Create sound effects
- `mixdown` - Export final compositions

### Development Commands

```bash
# Install dependencies
npm install

# Start all development servers
npm run dev

# Start individual services
npm run dev:web      # Web app only
npm run dev:server   # MCP server only

# Build for production
npm run build

# Run tests
npm run test

# Lint code
npm run lint

# Type checking
npm run type-check
```

### Audio Engine

The audio engine (`apps/web/src/lib/audio/`) handles:

- **Bar Synchronization**: All audio changes align to bar boundaries
- **4-Slot Mixing**: Independent tracks for different instrument types
- **Crossfades**: Smooth transitions between audio sections
- **Pre-buffering**: Seamless playback with lookahead generation

```typescript
// Example usage
const audioEngine = new AudioEngine();
await audioEngine.loadTrack('drums', drumTrackUrl);
audioEngine.scheduleChange('bass', bassTrackUrl, { atBar: 8 });
```

### Conversation System

Voice interactions use ElevenLabs WebRTC with custom scheduling:

```typescript
// Start voice session
const token = await fetch('/api/conversation-token').then(r => r.json());
const session = await startSession({ conversationToken: token });

// Queue speech to align with music
audioEngine.queueSpeech("Great! Now let's add a bass line...", { afterBar: 4 });
```

## Testing

### Running Tests

```bash
# Unit tests
npm run test:unit

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e

# Audio engine tests
npm run test:audio
```

### Test Categories

1. **Voice System**: WebRTC reliability, device switching, barge-in prevention
2. **Music Generation**: Latency, quality, API constraints
3. **Audio Engine**: Bar timing, crossfades, buffer management
4. **User Experience**: Speech queue, beginner mode, guided flow

## Deployment

### Production Build

```bash
# Build all packages
npm run build

# Start production server
npm run start
```

### Environment Setup

```bash
# Production environment variables
ELEVENLABS_API_KEY=your_production_key
NODE_ENV=production
PORT=3001
```

### Security Checklist

- [ ] API keys never exposed to client
- [ ] Conversation tokens have short TTL
- [ ] Rate limiting implemented
- [ ] Audio URLs are signed and temporary
- [ ] CORS properly configured

## Troubleshooting

### Common Issues

**Audio not playing**
- Check browser permissions for microphone/audio
- Verify WebAudio context is resumed after user interaction
- Ensure audio files are properly loaded

**Voice session fails**
- Verify ElevenLabs API key has Conversational AI scope
- Check network connectivity for WebRTC
- Try refreshing conversation token

**Music generation slow**
- Check ElevenLabs API tier limits
- Verify network connection to ElevenLabs servers
- Consider implementing request queuing

**Build errors**
- Run `npm run clean` and reinstall dependencies
- Check Node.js version (18+ required)
- Verify all environment variables are set

### Debug Mode

Enable debug logging:

```bash
DEBUG=djbuddy:* npm run dev
```

### Performance Monitoring

Key metrics to monitor:
- Audio generation latency (target: <2s for 8 bars)
- WebRTC session success rate (target: >95%)
- Memory usage during long sessions
- API quota consumption

## Contributing

### Development Workflow

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and add tests
4. Run the test suite: `npm run test`
5. Commit your changes: `git commit -m 'Add amazing feature'`
6. Push to your branch: `git push origin feature/amazing-feature`
7. Open a Pull Request

### Code Style

- Use TypeScript for all new code
- Follow existing code formatting (Prettier)
- Add JSDoc comments for public APIs
- Write tests for new features

### Commit Messages

Follow conventional commits format:
```
feat: add voice queue system
fix: resolve audio crossfade timing
docs: update API documentation
test: add audio engine tests
```

## Resources

### ElevenLabs Documentation
- [React SDK](https://elevenlabs.io/docs/conversational-ai/docs/react-sdk)
- [JavaScript SDK](https://elevenlabs.io/docs/conversational-ai/docs/javascript-sdk)
- [Music API](https://elevenlabs.io/docs/api-reference/music)
- [Sound Effects](https://elevenlabs.io/docs/api-reference/sound-effects)
- [Streaming API](https://elevenlabs.io/docs/api-reference/streaming)

### Technical References
- [WebAudio API Guide](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- [WebRTC Documentation](https://webrtc.org/getting-started/)
- [Next.js Documentation](https://nextjs.org/docs)

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Support

- 📧 Email: support@djbuddy.com
- 💬 Discord: [DJ Buddy Community](https://discord.gg/djbuddy)
- 🐛 Issues: [GitHub Issues](https://github.com/djbuddy/djbuddy/issues)
- 📖 Docs: [Full Documentation](https://docs.djbuddy.com)

---

Made with ❤️ and AI 🤖