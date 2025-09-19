# DJ Buddy Implementation Plan

## Executive Summary
Build an AI-powered music creation companion using ElevenLabs' Conversational AI, Music, and Sound Effects APIs with a secure MCP server backend and React-based frontend featuring real-time audio mixing.

## Phase 1: Project Foundation (1-2 hours)

### 1.1 Monorepo Setup
- Initialize Turborepo monorepo structure
- Create three packages: `apps/web`, `servers/mcp`, `packages/shared`
- Configure TypeScript, ESLint, and Prettier
- Set up build scripts and development tooling

### 1.2 Environment Configuration
- Create `.env.example` template in `servers/mcp`
- Implement secure environment variable management
- Set up development and production configurations
- Configure CORS and security headers

### 1.3 Shared Package
- Define TypeScript interfaces for API contracts
- Create common utility functions
- Set up error types and constants
- Implement validation schemas

## Phase 2: MCP Server Implementation (2-3 hours)

### 2.1 Core Server Setup
- Initialize Express server with TypeScript
- Implement authentication middleware for API key management
- Set up logging with detailed request/response tracking
- Configure rate limiting and security middleware

### 2.2 Conversation Token Management
- Create `/api/conversation-token` endpoint
- Implement ElevenLabs API wrapper for token generation
- Add caching with TTL for tokens
- Implement participant name handling

### 2.3 MCP Tool Implementation
Following MCP best practices, create higher-level tools instead of mapping each API endpoint:

```typescript
// Tools to implement:
1. compose_music - Music generation with bar-synchronized parameters
2. edit_music_section - Modify existing tracks at specific bars
3. generate_sfx - Create sound effects with timing control
4. mixdown - Export final compositions
5. manage_session - Handle conversation lifecycle
```

### 2.4 Security Implementation
- OAuth Resource Server pattern for authentication
- Implement resource indicators (RFC 8707)
- Add signed URL generation for media assets
- Set up audit logging for all API calls
- Implement permission scoping

## Phase 3: Web Application Foundation (2-3 hours)

### 3.1 Next.js Setup
- Initialize Next.js 14 with App Router
- Configure TypeScript and module resolution
- Set up API routes for proxying MCP server
- Implement SSR/CSR optimization

### 3.2 Conversation Integration
- Install `@elevenlabs/react` SDK
- Create `useConversation` hook wrapper
- Implement WebRTC session management
- Add microphone permission handling
- Create conversation state management

### 3.3 Audio Engine Core
- Implement WebAudio API wrapper class
- Create 4-slot mixer architecture (drums, bass, melody, sfx)
- Implement bar-synchronized scheduling system
- Add crossfade engine (40-80ms transitions)
- Create audio buffer pre-loading system

### 3.4 UI Components
- Create mixer interface with 4 slots
- Implement bar progress indicators
- Add level meters and mute controls
- Create conversation status display
- Implement beginner mode toggle

## Phase 4: Music Generation Integration (2 hours)

### 4.1 Music API Integration
- Implement music composition with ElevenLabs API
- Add support for mood, BPM, key, and bar count parameters
- Create seed management for reproducible generation
- Implement streaming URL handling
- Add generation queue management

### 4.2 Sound Effects Integration
- Implement SFX generation with timing control
- Create riser generation for bar 8 buildups
- Add loop support for background elements
- Implement complexity and style parameters

### 4.3 Library System
- Create composition recipe storage
- Implement prompt template management
- Add action history tracking
- Create export/import functionality

## Phase 5: Teaching-Buddy AI (1-2 hours)

### 5.1 Conversation Flow Design
- Implement step-by-step guidance system:
  1. Drums selection and energy
  2. Bass line complementing drums
  3. Melody creation assistance
  4. Riser and tension elements
  5. Energy fine-tuning
- Create two-choice prompt system
- Add context-aware explanations

### 5.2 Speech Queue Management
- Implement speech scheduling aligned to bar boundaries
- Create queue system that waits for audio playback
- Add interruption prevention during teaching
- Implement barge-in control

### 5.3 Beginner Mode
- Create educational tooltips for music terminology
- Add voice coaching tied to bar events
- Implement progressive difficulty system
- Create helpful error messages and recovery

## Phase 6: Testing & Polish (1 hour)

### 6.1 Testing Implementation
- Unit tests for MCP tools
- Integration tests for API endpoints
- WebRTC connection reliability tests
- Audio engine timing tests
- End-to-end user flow tests

### 6.2 Performance Optimization
- Implement audio pre-buffering strategy
- Optimize API call batching
- Add request caching where appropriate
- Implement lazy loading for UI components

### 6.3 Security Hardening
- API key rotation system
- Implement CSP headers
- Add request signing for media URLs
- Set up rate limiting per session
- Audit log implementation

## Technical Stack

### Backend (MCP Server)
- Node.js with TypeScript
- Express.js for HTTP server
- ElevenLabs SDK for API integration
- JSON Schema for validation
- Winston for logging

### Frontend (Web App)
- Next.js 14 with App Router
- React 18 with TypeScript
- @elevenlabs/react for conversation
- WebAudio API for mixing
- Tailwind CSS for styling

### Infrastructure
- Turborepo for monorepo management
- Docker for containerization
- Environment-based configuration
- GitHub Actions for CI/CD

## Key Implementation Details

### MCP Server Best Practices
1. **Tool Grouping**: Higher-level tools instead of 1:1 API mapping
2. **Schema Validation**: Strict parameter validation
3. **Logging**: Detailed request/response tracking
4. **Security**: OAuth Resource Server pattern
5. **Documentation**: Clear tool descriptions and examples

### Audio Engine Architecture
1. **4-Slot Mixer**: Independent tracks for drums, bass, melody, sfx
2. **Bar Synchronization**: All changes align to 4/8 bar boundaries
3. **Crossfades**: 40-80ms transitions between sections
4. **Pre-buffering**: Load next section before current ends
5. **Memory Management**: Efficient buffer reuse

### Conversation System
1. **WebRTC Priority**: Use WebRTC for lower latency
2. **Token Management**: Short-TTL tokens with caching
3. **Client Tools**: Define tools for UI interactions
4. **Error Recovery**: Graceful fallback to WebSocket

## ElevenLabs API Integration Details

### Conversation API
- **Endpoint**: `GET https://api.elevenlabs.io/v1/convai/conversation/token`
- **Auth**: `xi-api-key` header
- **Parameters**: `agent_id` (required), `participant_name` (optional)
- **Response**: JSON with `token` string

### Music API
- **Endpoint**: `POST https://api.elevenlabs.io/v1/music`
- **Parameters**:
  - `prompt` (text description, max 2000 chars)
  - `music_length_ms` (10,000-300,000ms)
  - `output_format` (mp3_44100_128 default)
  - `model_id` (music_v1 default)
- **Constraints**: Creator/Pro tier for higher quality

### Sound Effects API
- **Duration**: 0.1 to 30 seconds
- **Features**: Looping, prompt influence control
- **Cost**: 40 credits per second when duration specified
- **Output**: MP3 format, 48kHz sample rate

### WebSocket/WebRTC
- **WebSocket**: `wss://api.elevenlabs.io/v1/convai/conversation`
- **WebRTC**: Token-based authentication
- **Events**: `user_transcript`, `agent_response`, `audio`, `interruption`

## File Structure
```
djbuddy/
├── apps/web/
│   ├── src/
│   │   ├── app/            # Next.js app router
│   │   ├── components/     # React components
│   │   ├── hooks/          # Custom hooks
│   │   ├── lib/           # Utilities
│   │   │   ├── audio/     # Audio engine
│   │   │   └── api/       # API clients
│   │   └── styles/        # CSS/Tailwind
│   └── package.json
├── servers/mcp/
│   ├── src/
│   │   ├── index.ts       # Server entry
│   │   ├── routes/        # API routes
│   │   ├── services/      # Business logic
│   │   ├── tools/         # MCP tools
│   │   └── middleware/    # Auth, logging
│   ├── .env.example
│   └── package.json
├── packages/shared/
│   ├── src/
│   │   ├── types/         # TypeScript types
│   │   ├── schemas/       # Validation schemas
│   │   └── utils/         # Shared utilities
│   └── package.json
├── turbo.json             # Turborepo config
└── package.json           # Root package
```

## MCP Tools Specification

### 1. compose_music
```typescript
interface ComposeMusicParams {
  prompt: string;
  mood?: string;
  bpm?: number;
  key?: string;
  bars?: number; // default 8
  seed?: number;
  vocals?: boolean;
}

interface ComposeMusicResponse {
  trackId: string;
  streamUrl: string;
  meta: {
    duration: number;
    bpm: number;
    key: string;
    bars: number;
  };
}
```

### 2. edit_music_section
```typescript
interface EditMusicSectionParams {
  trackId: string;
  bars: { from: number; to: number };
  action: string;
  instrument?: string;
  intensity?: number;
  melody?: string;
}

interface EditMusicSectionResponse {
  sectionUrl: string;
  trackId: string; // updated track ID
}
```

### 3. generate_sfx
```typescript
interface GenerateSfxParams {
  prompt: string;
  seconds?: number;
  style?: string;
  complexity?: string;
  loop?: boolean;
}

interface GenerateSfxResponse {
  sfxId: string;
  url: string;
  duration: number;
  loop: boolean;
}
```

### 4. mixdown
```typescript
interface MixdownParams {
  trackId: string;
  stems?: string[];
  format?: 'wav' | 'mp3'; // default 'wav'
}

interface MixdownResponse {
  downloadUrl: string;
  format: string;
  duration: number;
}
```

### 5. manage_session
```typescript
interface ManageSessionParams {
  action: 'start' | 'end' | 'status';
  agentId?: string;
  participantName?: string;
}

interface ManageSessionResponse {
  conversationId?: string;
  token?: string;
  status: 'active' | 'ended' | 'error';
}
```

## Security Considerations

### API Key Management
- **Server-Only Keys**: Never expose ElevenLabs API keys to client
- **Token-Based Auth**: Use conversation tokens for WebRTC sessions
- **Scope & Quotas**: Implement proper API key scoping and rotation
- **Audit Logging**: Track all API calls with provenance data

### Data Protection
- Short-TTL signed URLs for media assets
- Rate limiting per session/user
- No persistent storage of user audio data
- Compliance with audio data handling best practices

### MCP Security Best Practices
- OAuth Resource Server pattern
- Resource indicators (RFC 8707) for token mis-redemption prevention
- Proper root filesystem boundaries
- Comprehensive logging for audit trails

## Success Criteria
- ✅ Audio generation < 2s for 8 bars
- ✅ WebRTC session success rate > 95%
- ✅ Zero audio dropouts during playback
- ✅ Seamless bar-synchronized mixing
- ✅ Intuitive beginner guidance
- ✅ Secure API key management
- ✅ All MCP tools functional

## Risk Mitigation

### High Risk Items
- **ElevenLabs API Rate Limits**: Implement queue management and user feedback
- **WebRTC Compatibility**: Fallback to WebSocket, comprehensive device testing
- **Audio Latency**: Pre-buffering strategy, optimized scheduling

### Medium Risk Items
- **Music Quality**: Multiple generation attempts, user feedback loops
- **AI Response Quality**: Conversation flow testing, prompt optimization
- **Cross-Platform Audio**: Progressive enhancement, fallback implementations

## Development Timeline

| Phase | Duration | Priority | Dependencies |
|-------|----------|----------|--------------|
| Project Setup | 1-2 hrs | High | None |
| MCP Server | 2-3 hrs | High | Project Setup |
| Web Foundation | 2-3 hrs | High | MCP Server |
| Music Integration | 2 hrs | High | Web Foundation |
| Teaching Interface | 1-2 hrs | Medium | Music Integration |
| Testing & Polish | 1 hr | High | All Phases |

**Total Estimated Time**: 9-13 hours

## Next Steps
1. Initialize monorepo structure with Turborepo
2. Set up environment variables and security
3. Implement MCP server with ElevenLabs integration
4. Build WebAudio engine foundation
5. Integrate conversation system
6. Add music generation tools
7. Implement teaching flow
8. Test and optimize performance

## Resources
- [ElevenLabs React SDK](https://elevenlabs.io/docs/agents-platform/libraries/react)
- [ElevenLabs API Reference](https://elevenlabs.io/docs/api-reference)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [WebAudio API Guide](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- [Turborepo Documentation](https://turbo.build/repo/docs)