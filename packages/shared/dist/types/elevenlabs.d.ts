/**
 * ElevenLabs API Types for DJ Buddy
 * Interfaces for ElevenLabs Conversational AI, Music, and Sound Effects APIs
 */
export interface ConversationTokenRequest {
    agent_id: string;
    participant_name?: string;
}
export interface ConversationTokenResponse {
    token: string;
    expires_at: string;
}
export interface ElevenLabsConversationStatus {
    conversation_id: string;
    status: 'active' | 'ended' | 'error';
    agent_id: string;
    participant_name?: string;
    created_at: string;
    updated_at: string;
}
export interface MusicGenerationRequest {
    prompt: string;
    music_length_ms?: number;
    output_format?: 'mp3_44100_128' | 'mp3_44100_192';
    model_id?: 'music_v1';
    seed?: number;
}
export interface MusicGenerationResponse {
    audio_url: string;
    generation_id: string;
    metadata: {
        duration_ms: number;
        prompt: string;
        seed?: number;
        model_id: string;
    };
}
export interface SoundEffectsRequest {
    prompt: string;
    duration_seconds?: number;
    prompt_influence?: number;
    output_format?: 'mp3_44100_128';
}
export interface SoundEffectsResponse {
    audio_url: string;
    generation_id: string;
    metadata: {
        duration_ms: number;
        prompt: string;
        prompt_influence?: number;
    };
}
export interface ElevenLabsConversationEvent {
    type: 'user_transcript' | 'agent_response' | 'audio' | 'interruption';
    data: any;
    timestamp: string;
}
export interface UserTranscriptEvent extends ElevenLabsConversationEvent {
    type: 'user_transcript';
    data: {
        transcript: string;
        confidence: number;
        is_final: boolean;
    };
}
export interface AgentResponseEvent extends ElevenLabsConversationEvent {
    type: 'agent_response';
    data: {
        text: string;
        audio_url?: string;
        tool_calls?: ToolCall[];
    };
}
export interface ToolCall {
    tool_name: string;
    parameters: Record<string, any>;
    tool_call_id: string;
}
export interface ElevenLabsError {
    code: string;
    message: string;
    details?: Record<string, any>;
}
export interface ElevenLabsAPIResponse<T> {
    success: boolean;
    data?: T;
    error?: ElevenLabsError;
}
export interface RateLimitInfo {
    limit: number;
    remaining: number;
    reset: number;
    retry_after?: number;
}
