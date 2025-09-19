import { z } from 'zod';

// Audio Engine Schemas
export const AudioSlotSchema = z.enum(['drums', 'bass', 'melody', 'sfx']);

export const AudioTrackMetaSchema = z.object({
  duration: z.number().positive(),
  bpm: z.number().min(60).max(200),
  key: z.string(),
  bars: z.number().int().positive(),
});

export const AudioTrackSchema = z.object({
  id: z.string(),
  url: z.string().url(),
  meta: AudioTrackMetaSchema,
  slot: AudioSlotSchema,
});

// MCP Tool Schemas
export const ComposeMusicParamsSchema = z.object({
  prompt: z.string().min(1).max(2000),
  mood: z.string().optional(),
  bpm: z.number().min(60).max(200).optional(),
  key: z.string().optional(),
  bars: z.number().int().min(4).max(32).default(8),
  seed: z.number().int().optional(),
  vocals: z.boolean().default(false),
});

export const ComposeMusicResponseSchema = z.object({
  trackId: z.string(),
  streamUrl: z.string().url(),
  meta: AudioTrackMetaSchema,
});

export const EditMusicSectionParamsSchema = z.object({
  trackId: z.string(),
  bars: z.object({
    from: z.number().int().min(0),
    to: z.number().int().min(0),
  }),
  action: z.string(),
  instrument: z.string().optional(),
  intensity: z.number().min(0).max(1).optional(),
  melody: z.string().optional(),
});

export const EditMusicSectionResponseSchema = z.object({
  sectionUrl: z.string().url(),
  trackId: z.string(),
});

export const GenerateSfxParamsSchema = z.object({
  prompt: z.string().min(1).max(1000),
  seconds: z.number().min(0.1).max(30).optional(),
  style: z.string().optional(),
  complexity: z.string().optional(),
  loop: z.boolean().default(false),
});

export const GenerateSfxResponseSchema = z.object({
  sfxId: z.string(),
  url: z.string().url(),
  duration: z.number().positive(),
  loop: z.boolean(),
});

export const MixdownParamsSchema = z.object({
  trackId: z.string(),
  stems: z.array(z.string()).optional(),
  format: z.enum(['wav', 'mp3']).default('wav'),
});

export const MixdownResponseSchema = z.object({
  downloadUrl: z.string().url(),
  format: z.string(),
  duration: z.number().positive(),
});

export const ManageSessionParamsSchema = z.object({
  action: z.enum(['start', 'end', 'status']),
  agentId: z.string().optional(),
  participantName: z.string().optional(),
});

export const ManageSessionResponseSchema = z.object({
  conversationId: z.string().optional(),
  token: z.string().optional(),
  status: z.enum(['active', 'ended', 'error']),
});

// Conversation Schemas
export const ConversationTokenSchema = z.object({
  token: z.string(),
  expiresAt: z.string().datetime(),
  conversationId: z.string(),
});

export const ConversationStatusSchema = z.object({
  status: z.enum(['active', 'ended', 'error']),
  conversationId: z.string(),
  participantName: z.string().optional(),
});

// Configuration Schemas
export const AudioEngineConfigSchema = z.object({
  crossfadeDuration: z.number().min(10).max(500).default(60),
  bufferSize: z.number().int().positive().default(4096),
  sampleRate: z.number().int().positive().default(44100),
  lookaheadBars: z.number().int().min(1).max(8).default(2),
});

export const AppConfigSchema = z.object({
  audio: AudioEngineConfigSchema,
  api: z.object({
    baseUrl: z.string().url(),
    timeout: z.number().positive().default(30000),
  }),
  features: z.object({
    beginnerMode: z.boolean().default(true),
    voiceGuidance: z.boolean().default(true),
  }),
});

// Error Schemas
export const APIErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.any().optional(),
});

// Library Schemas
export const CompositionRecipeSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  prompt: z.string().min(1).max(2000),
  params: ComposeMusicParamsSchema,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const ActionHistorySchema = z.object({
  id: z.string(),
  type: z.enum(['compose', 'edit', 'sfx', 'mixdown']),
  params: z.any(),
  result: z.any(),
  timestamp: z.string().datetime(),
});

// Validation Helper Functions
export const validateComposeMusicParams = (data: unknown) =>
  ComposeMusicParamsSchema.parse(data);

export const validateGenerateSfxParams = (data: unknown) =>
  GenerateSfxParamsSchema.parse(data);

export const validateEditMusicSectionParams = (data: unknown) =>
  EditMusicSectionParamsSchema.parse(data);

export const validateMixdownParams = (data: unknown) =>
  MixdownParamsSchema.parse(data);

export const validateManageSessionParams = (data: unknown) =>
  ManageSessionParamsSchema.parse(data);

export const validateAudioEngineConfig = (data: unknown) =>
  AudioEngineConfigSchema.parse(data);

export const validateAppConfig = (data: unknown) =>
  AppConfigSchema.parse(data);