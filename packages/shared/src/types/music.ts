import { z } from 'zod';

// Music Generation Parameters
export const ComposeMusicParamsSchema = z.object({
  prompt: z.string().max(2000),
  mood: z.string().optional(),
  bpm: z.number().min(60).max(200).optional(),
  key: z.string().optional(),
  bars: z.number().min(4).max(32).default(8),
  seed: z.number().optional(),
  vocals: z.boolean().default(false),
  intensity: z.number().min(0.1).max(1).default(0.7),
  style: z.string().optional(),
});

export type ComposeMusicParams = z.infer<typeof ComposeMusicParamsSchema>;

// Music Generation Response
export const ComposeMusicResponseSchema = z.object({
  trackId: z.string(),
  streamUrl: z.string(),
  meta: z.object({
    duration: z.number(),
    bpm: z.number(),
    key: z.string().optional(),
    bars: z.number(),
    mood: z.string().optional(),
    style: z.string().optional(),
  }),
  expiresAt: z.number().optional(),
});

export type ComposeMusicResponse = z.infer<typeof ComposeMusicResponseSchema>;

// Edit Music Section Parameters
export const EditMusicSectionParamsSchema = z.object({
  trackId: z.string(),
  bars: z.object({
    from: z.number(),
    to: z.number(),
  }),
  action: z.string(),
  instrument: z.string().optional(),
  intensity: z.number().min(0.1).max(1).optional(),
  melody: z.string().optional(),
  preserveStructure: z.boolean().default(true),
});

export type EditMusicSectionParams = z.infer<typeof EditMusicSectionParamsSchema>;

// Edit Music Section Response
export const EditMusicSectionResponseSchema = z.object({
  sectionUrl: z.string(),
  trackId: z.string(),
  appliedChanges: z.array(z.string()),
  expiresAt: z.number().optional(),
});

export type EditMusicSectionResponse = z.infer<typeof EditMusicSectionResponseSchema>;

// Sound Effects Generation Parameters
export const GenerateSfxParamsSchema = z.object({
  prompt: z.string().max(1000),
  seconds: z.number().min(0.1).max(30).optional(),
  style: z.string().optional(),
  complexity: z.enum(['simple', 'medium', 'complex']).default('medium'),
  loop: z.boolean().default(false),
  timing: z.object({
    targetBar: z.number().optional(),
    fadeIn: z.number().default(0),
    fadeOut: z.number().default(0),
  }).optional(),
});

export type GenerateSfxParams = z.infer<typeof GenerateSfxParamsSchema>;

// Sound Effects Generation Response
export const GenerateSfxResponseSchema = z.object({
  sfxId: z.string(),
  url: z.string(),
  duration: z.number(),
  loop: z.boolean(),
  metadata: z.object({
    prompt: z.string(),
    style: z.string().optional(),
    complexity: z.string(),
  }),
  expiresAt: z.number().optional(),
});

export type GenerateSfxResponse = z.infer<typeof GenerateSfxResponseSchema>;

// Mixdown Parameters
export const MixdownParamsSchema = z.object({
  trackId: z.string(),
  stems: z.array(z.string()).optional(),
  format: z.enum(['wav', 'mp3']).default('wav'),
  quality: z.enum(['low', 'medium', 'high']).default('high'),
  normalize: z.boolean().default(true),
});

export type MixdownParams = z.infer<typeof MixdownParamsSchema>;

// Mixdown Response
export const MixdownResponseSchema = z.object({
  downloadUrl: z.string(),
  format: z.string(),
  duration: z.number(),
  fileSize: z.number(),
  expiresAt: z.number(),
});

export type MixdownResponse = z.infer<typeof MixdownResponseSchema>;

// Music Library Item
export const MusicLibraryItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  tracks: z.array(z.object({
    slot: z.string(),
    trackId: z.string(),
    prompt: z.string(),
    metadata: z.record(z.any()),
  })),
  composition: z.object({
    bpm: z.number(),
    key: z.string().optional(),
    mood: z.string().optional(),
    style: z.string().optional(),
    bars: z.number(),
  }),
  createdAt: z.number(),
  updatedAt: z.number(),
  tags: z.array(z.string()).optional(),
});

export type MusicLibraryItem = z.infer<typeof MusicLibraryItemSchema>;

// Session Management Types (for compatibility)
export const ManageSessionParamsSchema = z.object({
  action: z.enum(['start', 'end', 'status']),
  agentId: z.string().optional(),
  participantName: z.string().optional(),
});

export type ManageSessionParams = z.infer<typeof ManageSessionParamsSchema>;

export const ManageSessionResponseSchema = z.object({
  success: z.boolean(),
  conversationId: z.string().optional(),
  token: z.string().optional(),
  status: z.string(),
  meta: z.record(z.any()).optional(),
  timestamp: z.string(),
});

export type ManageSessionResponse = z.infer<typeof ManageSessionResponseSchema>;

// Schema aliases for backward compatibility
export const generateSfxSchema = GenerateSfxParamsSchema;
export const mixdownSchema = MixdownParamsSchema;
export const manageSessionSchema = ManageSessionParamsSchema;