/**
 * Environment Configuration
 * Validates and exports environment variables
 */

import dotenv from 'dotenv';
import { envSchema, type EnvConfig } from '../shared';

// Load environment variables
dotenv.config();

// Validate environment variables
const validateEnv = (): EnvConfig => {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    console.error('Environment validation failed:', error);
    process.exit(1);
  }
};

export const config = validateEnv();

// Export individual config sections for convenience
export const serverConfig = {
  port: config.PORT,
  host: config.HOST,
  nodeEnv: config.NODE_ENV
};

export const elevenLabsConfig = {
  apiKey: config.ELEVENLABS_API_KEY,
  baseUrl: config.ELEVENLABS_BASE_URL
};

export const securityConfig = {
  jwtSecret: config.JWT_SECRET,
  allowedOrigins: config.ALLOWED_ORIGINS.split(',')
};

export const rateLimitConfig = {
  windowMs: config.API_RATE_LIMIT_WINDOW_MS,
  maxRequests: config.API_RATE_LIMIT_MAX_REQUESTS
};

export const cacheConfig = {
  ttlSeconds: config.CACHE_TTL_SECONDS,
  tokenTtlSeconds: config.TOKEN_TTL_SECONDS
};

export const logConfig = {
  level: config.LOG_LEVEL,
  format: 'combined'
};