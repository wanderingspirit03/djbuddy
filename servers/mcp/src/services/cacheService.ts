/**
 * Cache Service
 * In-memory caching for conversation tokens and other temporary data
 */

import NodeCache from 'node-cache';
import { cacheConfig } from '../config/environment';
import { logger } from '../utils/logger';

/**
 * Cache Service Class
 * Manages in-memory caching with TTL support
 */
class CacheService {
  private cache: NodeCache;

  constructor() {
    this.cache = new NodeCache({
      stdTTL: cacheConfig.ttlSeconds,
      checkperiod: 120, // Check for expired keys every 2 minutes
      useClones: false,
      deleteOnExpire: true
    });

    // Log cache events
    this.cache.on('set', (key, value) => {
      logger.debug('Cache set', { key, hasValue: !!value });
    });

    this.cache.on('del', (key, value) => {
      logger.debug('Cache delete', { key });
    });

    this.cache.on('expired', (key, value) => {
      logger.debug('Cache expired', { key });
    });
  }

  /**
   * Set a value in cache with optional TTL
   */
  set<T>(key: string, value: T, ttl?: number): boolean {
    try {
      return this.cache.set(key, value, ttl);
    } catch (error) {
      logger.error('Cache set error', {
        key,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      return false;
    }
  }

  /**
   * Get a value from cache
   */
  get<T>(key: string): T | undefined {
    try {
      return this.cache.get<T>(key);
    } catch (error) {
      logger.error('Cache get error', {
        key,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      return undefined;
    }
  }

  /**
   * Delete a value from cache
   */
  del(key: string): number {
    try {
      return this.cache.del(key);
    } catch (error) {
      logger.error('Cache delete error', {
        key,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      return 0;
    }
  }

  /**
   * Check if key exists in cache
   */
  has(key: string): boolean {
    try {
      return this.cache.has(key);
    } catch (error) {
      logger.error('Cache has error', {
        key,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      return false;
    }
  }

  /**
   * Get cache statistics
   */
  getStats() {
    return this.cache.getStats();
  }

  /**
   * Flush all cache entries
   */
  flushAll(): void {
    this.cache.flushAll();
    logger.info('Cache flushed');
  }

  /**
   * Set conversation token with specific TTL
   */
  setConversationToken(tokenId: string, tokenData: any): boolean {
    return this.set(`token:${tokenId}`, tokenData, cacheConfig.tokenTtlSeconds);
  }

  /**
   * Get conversation token
   */
  getConversationToken(tokenId: string): any {
    return this.get(`token:${tokenId}`);
  }

  /**
   * Delete conversation token
   */
  deleteConversationToken(tokenId: string): number {
    return this.del(`token:${tokenId}`);
  }

  /**
   * Set generation result with default TTL
   */
  setGenerationResult(generationId: string, result: any): boolean {
    return this.set(`generation:${generationId}`, result);
  }

  /**
   * Get generation result
   */
  getGenerationResult(generationId: string): any {
    return this.get(`generation:${generationId}`);
  }

  /**
   * Set user session data
   */
  setSessionData(sessionId: string, data: any, ttl?: number): boolean {
    return this.set(`session:${sessionId}`, data, ttl || 1800); // 30 minutes default
  }

  /**
   * Get user session data
   */
  getSessionData(sessionId: string): any {
    return this.get(`session:${sessionId}`);
  }

  /**
   * Set rate limit data
   */
  setRateLimit(key: string, count: number, ttl: number): boolean {
    return this.set(`ratelimit:${key}`, count, ttl);
  }

  /**
   * Get rate limit data
   */
  getRateLimit(key: string): number | undefined {
    return this.get<number>(`ratelimit:${key}`);
  }

  /**
   * Increment rate limit counter
   */
  incrementRateLimit(key: string, ttl: number): number {
    const current = this.getRateLimit(key) || 0;
    const newCount = current + 1;
    this.setRateLimit(key, newCount, ttl);
    return newCount;
  }
}

// Export singleton instance
export const cacheService = new CacheService();