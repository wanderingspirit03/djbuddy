import { z } from 'zod';

// Audio Slot Types
export enum AudioSlot {
  DRUMS = 'drums',
  BASS = 'bass',
  MELODY = 'melody',
  SFX = 'sfx',
}

// Audio Track Schema
export const AudioTrackSchema = z.object({
  id: z.string(),
  slot: z.nativeEnum(AudioSlot),
  url: z.string(),
  duration: z.number(),
  bpm: z.number(),
  key: z.string().optional(),
  bars: z.number(),
  volume: z.number().min(0).max(1).default(1),
  muted: z.boolean().default(false),
  metadata: z.object({
    title: z.string().optional(),
    prompt: z.string().optional(),
    seed: z.number().optional(),
    generatedAt: z.number().optional(),
  }).optional(),
});

export type AudioTrack = z.infer<typeof AudioTrackSchema>;

// Bar Event Schema
export const BarEventSchema = z.object({
  type: z.enum(['change', 'speech', 'effect']),
  targetBar: z.number(),
  slot: z.nativeEnum(AudioSlot).optional(),
  trackId: z.string().optional(),
  speechText: z.string().optional(),
  crossfadeDuration: z.number().default(50), // milliseconds
  scheduled: z.boolean().default(false),
});

export type BarEvent = z.infer<typeof BarEventSchema>;

// Audio Engine State
export const AudioEngineStateSchema = z.object({
  isPlaying: z.boolean().default(false),
  currentBar: z.number().default(0),
  totalBars: z.number().default(8),
  bpm: z.number().default(120),
  tracks: z.record(z.nativeEnum(AudioSlot), AudioTrackSchema.optional()),
  scheduledEvents: z.array(BarEventSchema),
  masterVolume: z.number().min(0).max(1).default(0.8),
});

export type AudioEngineState = z.infer<typeof AudioEngineStateSchema>;

// Crossfade Configuration
export const CrossfadeConfigSchema = z.object({
  enabled: z.boolean().default(true),
  duration: z.number().min(20).max(200).default(50), // milliseconds
  curve: z.enum(['linear', 'exponential', 'logarithmic']).default('exponential'),
  barAlignment: z.boolean().default(true),
});

export type CrossfadeConfig = z.infer<typeof CrossfadeConfigSchema>;

// Audio Buffer State
export const AudioBufferStateSchema = z.object({
  isLoaded: z.boolean(),
  isLoading: z.boolean(),
  loadProgress: z.number().min(0).max(1),
  error: z.string().optional(),
  duration: z.number().optional(),
  sampleRate: z.number().optional(),
});

export type AudioBufferState = z.infer<typeof AudioBufferStateSchema>;

// Audio Error Types
export interface AudioError extends Error {
  type: 'LOADING_ERROR' | 'PLAYBACK_ERROR' | 'TIMING_ERROR' | 'CONTEXT_ERROR';
  details?: any;
}