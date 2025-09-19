/**
 * MCP Tool Types for DJ Buddy
 * Defines the interfaces for all 5 MCP tools as specified in the implementation plan
 */
export interface BaseResponse {
    success: boolean;
    error?: string;
    timestamp: string;
}
export interface ComposeMusicParams {
    prompt: string;
    mood?: string;
    bpm?: number;
    key?: string;
    bars?: number;
    seed?: number;
    vocals?: boolean;
}
export interface ComposeMusicResponse extends BaseResponse {
    trackId: string;
    streamUrl: string;
    meta: {
        duration: number;
        bpm: number;
        key: string;
        bars: number;
        prompt: string;
        seed?: number;
    };
}
export interface EditMusicSectionParams {
    trackId: string;
    bars: {
        from: number;
        to: number;
    };
    action: string;
    instrument?: string;
    intensity?: number;
    melody?: string;
}
export interface EditMusicSectionResponse extends BaseResponse {
    sectionUrl: string;
    trackId: string;
    meta: {
        duration: number;
        bars: {
            from: number;
            to: number;
        };
        action: string;
    };
}
export interface GenerateSfxParams {
    prompt: string;
    seconds?: number;
    style?: string;
    complexity?: string;
    loop?: boolean;
}
export interface GenerateSfxResponse extends BaseResponse {
    sfxId: string;
    url: string;
    duration: number;
    loop: boolean;
    meta: {
        prompt: string;
        style?: string;
        complexity?: string;
    };
}
export interface MixdownParams {
    trackId: string;
    stems?: string[];
    format?: 'wav' | 'mp3';
}
export interface MixdownResponse extends BaseResponse {
    downloadUrl: string;
    format: string;
    duration: number;
    meta: {
        stems: string[];
        trackId: string;
    };
}
export interface ManageSessionParams {
    action: 'start' | 'end' | 'status';
    agentId?: string;
    participantName?: string;
}
export interface ManageSessionResponse extends BaseResponse {
    conversationId?: string;
    token?: string;
    status: 'active' | 'ended' | 'error';
    meta?: {
        agentId?: string;
        participantName?: string;
        sessionDuration?: number;
    };
}
export type MCPToolParams = ComposeMusicParams | EditMusicSectionParams | GenerateSfxParams | MixdownParams | ManageSessionParams;
export type MCPToolResponse = ComposeMusicResponse | EditMusicSectionResponse | GenerateSfxResponse | MixdownResponse | ManageSessionResponse;
export declare enum MCPToolName {
    COMPOSE_MUSIC = "compose_music",
    EDIT_MUSIC_SECTION = "edit_music_section",
    GENERATE_SFX = "generate_sfx",
    MIXDOWN = "mixdown",
    MANAGE_SESSION = "manage_session"
}
export interface MCPToolDefinition {
    name: MCPToolName;
    description: string;
    inputSchema: {
        type: 'object';
        properties: Record<string, any>;
        required?: string[];
    };
}
