/**
 * API Client for DJ Buddy Frontend
 * Clean, typed functions for communicating with the backend APIs
 */

// Base API configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// API Response types
interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, any>;
  };
  timestamp: string;
  requestId?: string;
}

// Music generation types
interface MusicGenerationRequest {
  prompt: string;
  bpm?: number;
  bars?: number;
  style?: string;
}

interface MusicGenerationResponse {
  trackId: string;
  streamUrl: string;
  meta: {
    duration: number; // milliseconds
    bpm: number;
    bars: number;
    key?: string;
    style?: string;
  };
}

// SFX generation types
interface SFXGenerationRequest {
  prompt: string;
  duration?: number;
}

interface SFXGenerationResponse {
  sfxId: string;
  streamUrl: string;
  meta: {
    duration: number;
    description: string;
  };
}

// Conversation token types
interface ConversationTokenRequest {
  participantName?: string;
}

interface ConversationTokenResponse {
  conversationToken: string;
  expiresAt?: string;
}

// Generic API client function
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

  const defaultHeaders = {
    'Content-Type': 'application/json',
  };

  const response = await fetch(url, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    let errorMessage = `HTTP ${response.status}: ${response.statusText}`;

    try {
      const errorData = JSON.parse(errorText);
      if (errorData.error?.message) {
        errorMessage = errorData.error.message;
      }
    } catch {
      // Use the default error message if JSON parsing fails
    }

    throw new Error(errorMessage);
  }

  const data = await response.json();

  // Handle API response wrapper
  if (data.success === false) {
    throw new Error(data.error?.message || 'API request failed');
  }

  return data.data || data;
}

// Music generation API
export const musicAPI = {
  /**
   * Generate a music track using the compose endpoint
   */
  async generateTrack(request: MusicGenerationRequest): Promise<MusicGenerationResponse> {
    return apiRequest<MusicGenerationResponse>('/api/music/compose', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  /**
   * Generate sound effects
   */
  async generateSFX(request: SFXGenerationRequest): Promise<SFXGenerationResponse> {
    return apiRequest<SFXGenerationResponse>('/api/music/sfx', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  /**
   * Get audio file by ID
   */
  getAudioUrl(audioId: string): string {
    return `${API_BASE_URL}/api/audio/${audioId}`;
  },
};

// Conversation API
export const conversationAPI = {
  /**
   * Get conversation token for ElevenLabs integration
   */
  async getConversationToken(request: ConversationTokenRequest = {}): Promise<ConversationTokenResponse> {
    return apiRequest<ConversationTokenResponse>('/api/conversation/token', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },
};

// MCP (Model Context Protocol) API
export const mcpAPI = {
  /**
   * Direct access to MCP compose-music tool
   */
  async composeMusic(request: MusicGenerationRequest): Promise<MusicGenerationResponse> {
    return apiRequest<MusicGenerationResponse>('/api/mcp/compose-music', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  /**
   * Get available MCP tools
   */
  async getTools(): Promise<any> {
    return apiRequest('/api/mcp/tools');
  },
};

// Health check API
export const healthAPI = {
  /**
   * Check API health status
   */
  async check(): Promise<any> {
    return apiRequest('/api/health');
  },
};

// Utility functions
export const apiUtils = {
  /**
   * Check if a URL is a valid audio stream
   */
  async validateAudioUrl(url: string): Promise<boolean> {
    try {
      const response = await fetch(url, { method: 'HEAD' });
      const contentType = response.headers.get('content-type');
      return response.ok && contentType?.startsWith('audio/') === true;
    } catch {
      return false;
    }
  },

  /**
   * Download audio file as blob
   */
  async downloadAudio(url: string): Promise<Blob> {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to download audio: ${response.statusText}`);
    }
    return response.blob();
  },

  /**
   * Create audio buffer from URL
   */
  async createAudioBuffer(audioContext: AudioContext, url: string): Promise<AudioBuffer> {
    const blob = await this.downloadAudio(url);
    const arrayBuffer = await blob.arrayBuffer();
    return audioContext.decodeAudioData(arrayBuffer);
  },
};

// Export main API object
export const api = {
  music: musicAPI,
  conversation: conversationAPI,
  mcp: mcpAPI,
  health: healthAPI,
  utils: apiUtils,
};

export default api;