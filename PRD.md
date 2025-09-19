# DJ Buddy - Product Requirements Document

## Overview

DJ Buddy is an AI-powered music creation companion that guides users through the process of creating electronic music tracks using conversational AI and real-time music generation. The application combines ElevenLabs' Conversational AI with their Music and Sound Effects APIs to create an interactive, educational music production experience.

## Goals

- Create an intuitive, voice-guided music creation experience for beginners
- Leverage AI conversation to teach music production concepts
- Provide real-time, bar-synchronized music generation and mixing
- Maintain professional audio quality while keeping the interface simple

## Target Users

- **Primary**: Music production beginners who want guided learning
- **Secondary**: Hobbyist producers looking for AI-assisted creativity
- **Tertiary**: Content creators needing quick music generation

## Technical Architecture

### System Components

1. **Web Application** (Next.js)
   - React-based UI with WebAudio integration
   - Real-time audio mixing and scheduling
   - Conversational AI interface

2. **MCP Server** (Node.js/Express)
   - Secure API key management
   - ElevenLabs API wrapper
   - Token generation and validation

3. **Shared Package**
   - Common types and utilities
   - API contracts between frontend and backend

### Monorepo Structure
```
/apps/web          # Next.js frontend
/servers/mcp       # MCP server
/packages/shared   # Shared utilities and types
```

## Feature Specifications

### Phase 1: Project Setup (1-2 hours)
**Objective**: Establish secure, scalable foundation

**Requirements**:
- Monorepo with proper workspace configuration
- Environment variable management (server-side only)
- Basic health checks and API validation
- Development tooling setup

**Acceptance Criteria**:
- [ ] All packages build successfully
- [ ] Environment variables properly isolated
- [ ] Dummy API call validates token setup

### Phase 2: Conversational AI Integration (1-2 hours)
**Objective**: Implement voice-based interaction system

**Requirements**:
- WebRTC session management via conversation tokens
- Voice activity detection and turn-taking
- Private agent mode for security
- Device selection capabilities

**API Endpoints**:
- `POST /api/conversation-token` - Generate secure conversation tokens

**Acceptance Criteria**:
- [ ] Start/stop conversation sessions
- [ ] ASR (Automatic Speech Recognition) functional
- [ ] TTS (Text-to-Speech) audible
- [ ] ConversationId properly managed

### Phase 3: Music & SFX API Integration (2 hours)
**Objective**: Wrap ElevenLabs music capabilities in MCP tools

**MCP Tools**:
```typescript
compose_music({
  prompt: string,
  mood?: string,
  bpm?: number,
  key?: string,
  bars?: number, // default 8
  seed?: number,
  vocals?: boolean
}) → { trackId: string, streamUrl: string, meta: object }

edit_music_section({
  trackId: string,
  bars: { from: number, to: number },
  action: string,
  instrument?: string,
  intensity?: number,
  melody?: string
}) → { sectionUrl: string }

generate_sfx({
  prompt: string,
  seconds?: number,
  style?: string,
  complexity?: string,
  loop?: boolean
}) → { sfxId: string, url: string }

mixdown({
  trackId: string,
  stems?: string[],
  format?: 'wav' | 'mp3' // default 'wav'
}) → { downloadUrl: string }
```

**Library System**:
- Save/load composition recipes
- Prompt templates and seed management
- Action history tracking

**Acceptance Criteria**:
- [ ] All MCP tools respond without blocking UI
- [ ] Signed URLs returned for audio assets
- [ ] Error handling for API rate limits

### Phase 4: Web Audio Engine (1-1.5 hours)
**Objective**: Build professional audio mixing with bar synchronization

**Features**:
- 4-slot audio mixer (drums, bass, melody, sfx)
- Bar-accurate scheduling (4 or 8 bar cycles)
- Crossfade transitions (40-80ms)
- Pre-buffering strategy for seamless playback

**Visual Components**:
- Bar progress indicators with LED-style feedback
- Per-slot level meters and mute controls
- Play/stop controls with visual feedback

**Technical Requirements**:
- WebAudio API integration
- Sub-frame accurate scheduling
- Memory-efficient audio buffer management

**Acceptance Criteria**:
- [ ] All audio starts at bar boundaries
- [ ] Smooth crossfades between sections
- [ ] Visual feedback synchronized with audio
- [ ] No audio dropouts during transitions

### Phase 5: Teaching-Buddy Interaction Model (0.5-1 hour)
**Objective**: Create guided learning experience

**Interaction Flow**:
1. **Drums**: Guide selection of drum pattern and energy
2. **Bass**: Complement drums with bass line
3. **Melody**: Help user hum or describe melody ideas
4. **Riser**: Add tension and buildup elements
5. **Energy Tweak**: Fine-tune overall track dynamics

**Conversation Design**:
- Two-choice prompts to reduce decision paralysis
- Context-aware explanations and tips
- Queued speech system (waits for audio playback)

**Beginner Mode Features**:
- Step-by-step guidance with explanations
- Musical terminology tooltips
- Voice coaching tied to bar events

**Acceptance Criteria**:
- [ ] Beginner mode toggle functional
- [ ] AI waits for new sections to play before speaking
- [ ] Two-choice prompts reduce overwhelm
- [ ] Educational tooltips provide context

## Security & Compliance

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

**Acceptance Criteria**:
- [ ] No API keys in client-side code
- [ ] Conversation tokens have appropriate TTL
- [ ] Rate limiting prevents abuse
- [ ] Audit logs capture usage patterns

## Testing Strategy

### Voice System Tests
- WebRTC session reliability across devices
- Microphone device switching
- Barge-in prevention during teaching moments

### Music Generation Tests
- 4/8-bar generation latency within acceptable bounds
- Creator/Pro tier constraint validation
- Streaming audio quality and timing

### Sound Effects Tests
- Precise timing alignment (2s riser at bar 8)
- Audio level management (no clipping)
- Effect integration with existing tracks

### User Experience Tests
- Speech queue timing validation
- First-loop playback without interruption
- Beginner mode guidance effectiveness

## Success Metrics

### Technical Metrics
- Audio generation latency < 2 seconds for 8-bar segments
- WebRTC session success rate > 95%
- Zero audio dropouts during normal operation

### User Experience Metrics
- Beginner mode completion rate
- Average session duration
- User progression through guided steps

### Quality Metrics
- Generated music matches user prompts (subjective evaluation)
- Voice guidance clarity and timing
- Overall user satisfaction scores

## Future Considerations

### Potential Enhancements
- Multi-user collaboration sessions
- Advanced music theory education modules
- Export to popular DAW formats
- Social sharing and community features

### Scalability Concerns
- API rate limiting and quota management
- Audio file storage and CDN distribution
- Real-time collaboration infrastructure
- Mobile app development

## Dependencies

### External Services
- ElevenLabs Conversational AI API
- ElevenLabs Music Generation API
- ElevenLabs Sound Effects API
- ElevenLabs Streaming API

### Technical Dependencies
- Next.js 14+ for web application
- Node.js/Express for MCP server
- WebRTC for real-time communication
- WebAudio API for audio processing

## Timeline

**Total Estimated Time**: 6-8 hours

| Phase | Duration | Priority |
|-------|----------|----------|
| Project Setup | 1-2 hrs | High |
| Conversational AI | 1-2 hrs | High |
| Music API Integration | 2 hrs | High |
| Audio Engine | 1-1.5 hrs | High |
| Teaching Interface | 0.5-1 hr | Medium |
| Security & Testing | 0.5 hr | High |

## Risk Assessment

### High Risk
- ElevenLabs API rate limits affecting user experience
- WebRTC compatibility across different browsers/devices
- Audio latency issues disrupting bar synchronization

### Medium Risk
- Music generation quality not meeting user expectations
- Voice AI responses becoming repetitive or unhelpful
- Cross-platform audio API differences

### Low Risk
- UI/UX refinements based on user feedback
- Performance optimization needs
- Feature scope creep

## Conclusion

DJ Buddy represents an innovative approach to music education and creation, combining cutting-edge AI conversation with professional music generation capabilities. The modular architecture ensures scalability while the guided interaction model makes music production accessible to beginners. Success depends on seamless integration of voice, music, and timing systems to create a magical, educational experience.