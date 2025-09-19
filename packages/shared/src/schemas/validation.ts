/**
 * Validation Schemas for DJ Buddy
 * Zod schemas for request validation
 */

import { z } from 'zod';

// MCP Tool Validation Schemas
export const composeMusicSchema = z.object({
  prompt: z.string().min(1).max(2000),
  mood: z.string().optional(),
  bpm: z.number().min(60).max(200).optional(),
  key: z.string().optional(),
  bars: z.number().min(4).max(32).default(8),
  seed: z.number().optional(),
  vocals: z.boolean().default(false)
});

export const editMusicSectionSchema = z.object({
  trackId: z.string().min(1),
  bars: z.object({
    from: z.number().min(1),
    to: z.number().min(1)
  }).refine(data => data.to > data.from, {
    message: "End bar must be greater than start bar"
  }),
  action: z.string().min(1),
  instrument: z.string().optional(),
  intensity: z.number().min(0).max(1).optional(),
  melody: z.string().optional()
});

export const generateSfxSchema = z.object({
  prompt: z.string().min(1).max(1000),
  seconds: z.number().min(0.1).max(30).optional(),
  style: z.string().optional(),
  complexity: z.string().optional(),
  loop: z.boolean().default(false)
});

export const mixdownSchema = z.object({
  trackId: z.string().min(1),
  stems: z.array(z.string()).optional(),
  format: z.enum(['wav', 'mp3']).default('wav')
});

export const manageSessionSchema = z.object({
  action: z.enum(['start', 'end', 'status']),
  agentId: z.string().optional(),
  participantName: z.string().optional()
});

// API Request Schemas
export const conversationTokenSchema = z.object({
  agentId: z.string().min(1),
  participantName: z.string().optional()
});

// Environment Variables Schema
export const envSchema = z.object({
  ELEVENLABS_API_KEY: z.string().min(1),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform(val => parseInt(val, 10)).default('3001'),
  HOST: z.string().default('localhost'),
  JWT_SECRET: z.string().min(32),
  API_RATE_LIMIT_WINDOW_MS: z.string().transform(val => parseInt(val, 10)).default('900000'),
  API_RATE_LIMIT_MAX_REQUESTS: z.string().transform(val => parseInt(val, 10)).default('100'),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  ELEVENLABS_BASE_URL: z.string().url().default('https://api.elevenlabs.io'),
  CACHE_TTL_SECONDS: z.string().transform(val => parseInt(val, 10)).default('3600'),
  TOKEN_TTL_SECONDS: z.string().transform(val => parseInt(val, 10)).default('7200'),
  ALLOWED_ORIGINS: z.string().default('http://localhost:3000,http://localhost:3001')
});

// Common field validations
export const idSchema = z.string().min(1);
export const urlSchema = z.string().url();
export const positiveNumberSchema = z.number().positive();
export const nonEmptyStringSchema = z.string().min(1);

// Type exports
export type ComposeMusicInput = z.infer<typeof composeMusicSchema>;
export type EditMusicSectionInput = z.infer<typeof editMusicSectionSchema>;
export type GenerateSfxInput = z.infer<typeof generateSfxSchema>;
export type MixdownInput = z.infer<typeof mixdownSchema>;
export type ManageSessionInput = z.infer<typeof manageSessionSchema>;
export type ConversationTokenInput = z.infer<typeof conversationTokenSchema>;
export type EnvConfig = z.infer<typeof envSchema>;