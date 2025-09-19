import { z } from 'zod';

// Conversation Token Schema
export const ConversationTokenSchema = z.object({
  token: z.string(),
  conversationId: z.string().optional(),
  agentId: z.string().optional(),
  participantName: z.string().optional(),
  expiresAt: z.number().optional(),
});

export type ConversationToken = z.infer<typeof ConversationTokenSchema>;

// Conversation Status
export enum ConversationStatus {
  IDLE = 'idle',
  CONNECTING = 'connecting',
  CONNECTED = 'connected',
  SPEAKING = 'speaking',
  LISTENING = 'listening',
  PROCESSING = 'processing',
  ERROR = 'error',
  DISCONNECTED = 'disconnected',
}

// Conversation Events
export enum ConversationEvent {
  SESSION_START = 'session_start',
  SESSION_END = 'session_end',
  USER_TRANSCRIPT = 'user_transcript',
  AGENT_RESPONSE = 'agent_response',
  AUDIO_CHUNK = 'audio_chunk',
  INTERRUPTION = 'interruption',
  ERROR = 'error',
  STATUS_CHANGE = 'status_change',
}

// Speech Queue Item
export const SpeechQueueItemSchema = z.object({
  id: z.string(),
  text: z.string(),
  priority: z.enum(['low', 'normal', 'high']).default('normal'),
  scheduledBar: z.number().optional(),
  afterAudioComplete: z.boolean().default(false),
  bargeInPrevention: z.boolean().default(false),
  educationalContext: z.object({
    isEducational: z.boolean().default(false),
    topic: z.string().optional(),
    step: z.number().optional(),
  }).optional(),
});

export type SpeechQueueItem = z.infer<typeof SpeechQueueItemSchema>;

// Teaching Step
export enum TeachingStep {
  DRUMS = 'drums',
  BASS = 'bass',
  MELODY = 'melody',
  RISER = 'riser',
  ENERGY_TWEAK = 'energy_tweak',
}

// Teaching Context
export const TeachingContextSchema = z.object({
  currentStep: z.nativeEnum(TeachingStep),
  stepProgress: z.number().min(0).max(1),
  userChoices: z.record(z.string(), z.any()).optional(),
  nextPrompts: z.array(z.string()).optional(),
  educationalTips: z.array(z.string()).optional(),
});

export type TeachingContext = z.infer<typeof TeachingContextSchema>;

// Conversation Session Config
export const ConversationSessionConfigSchema = z.object({
  enableWebRTC: z.boolean().default(true),
  enableBeginnerMode: z.boolean().default(false),
  enableBargeInPrevention: z.boolean().default(true),
  audioDeviceId: z.string().optional(),
  microphoneDeviceId: z.string().optional(),
  teachingMode: z.boolean().default(true),
});

export type ConversationSessionConfig = z.infer<typeof ConversationSessionConfigSchema>;

// Device Information
export const AudioDeviceSchema = z.object({
  deviceId: z.string(),
  label: z.string(),
  kind: z.enum(['audioinput', 'audiooutput']),
  isDefault: z.boolean().default(false),
});

export type AudioDevice = z.infer<typeof AudioDeviceSchema>;