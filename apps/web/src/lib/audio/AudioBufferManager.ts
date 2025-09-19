import { AudioSlot, AudioTrack } from '@djbuddy/shared';

export interface BufferLoadOptions {
  priority: 'low' | 'normal' | 'high';
  timeout: number; // milliseconds
  retries: number;
  preload: boolean; // Whether to load immediately or defer
}

export interface BufferCacheEntry {
  id: string;
  url: string;
  buffer: AudioBuffer | null;
  status: 'idle' | 'loading' | 'loaded' | 'error' | 'disposed';
  loadProgress: number; // 0-1
  error: Error | null;
  lastUsed: number;
  loadStartTime: number;
  loadEndTime: number;
  priority: number;
  retryCount: number;
  size: number; // bytes
}

export interface PreloadRule {
  slot: AudioSlot;
  lookaheadBars: number;
  maxCacheSize: number; // in MB
  autoEvict: boolean;
}

export class AudioBufferManager extends EventTarget {
  private audioContext: AudioContext;
  private bufferCache: Map<string, BufferCacheEntry> = new Map();
  private loadQueue: string[] = [];
  private activeLoads: Set<string> = new Set();
  private maxConcurrentLoads = 3;
  private maxCacheSize = 50 * 1024 * 1024; // 50MB default
  private preloadRules: Map<AudioSlot, PreloadRule> = new Map();
  private cleanupInterval: number | null = null;

  constructor(audioContext: AudioContext, maxCacheSize: number = 50 * 1024 * 1024) {
    super();
    this.audioContext = audioContext;
    this.maxCacheSize = maxCacheSize;

    // Set up default preload rules
    this.initializePreloadRules();

    // Start periodic cleanup
    this.startCleanupInterval();
  }

  /**
   * Load an audio buffer for a track
   */
  async loadBuffer(track: AudioTrack, options: Partial<BufferLoadOptions> = {}): Promise<AudioBuffer> {
    const finalOptions: BufferLoadOptions = {
      priority: 'normal',
      timeout: 30000,
      retries: 3,
      preload: false,
      ...options,
    };

    const cacheKey = this.getCacheKey(track.url);
    let entry = this.bufferCache.get(cacheKey);

    if (!entry) {
      entry = this.createCacheEntry(track.url, finalOptions.priority);
      this.bufferCache.set(cacheKey, entry);
    }

    // If already loaded, return immediately
    if (entry.status === 'loaded' && entry.buffer) {
      entry.lastUsed = Date.now();
      return entry.buffer;
    }

    // If currently loading, wait for completion
    if (entry.status === 'loading') {
      return this.waitForLoad(cacheKey);
    }

    // If error and retries exhausted, throw
    if (entry.status === 'error' && entry.retryCount >= finalOptions.retries) {
      throw entry.error || new Error('Failed to load audio buffer');
    }

    // Start loading
    return this.startLoad(entry, finalOptions);
  }

  /**
   * Preload buffers for upcoming tracks
   */
  preloadForSlot(slot: AudioSlot, upcomingTracks: AudioTrack[]): void {
    const rule = this.preloadRules.get(slot);
    if (!rule) return;

    upcomingTracks.forEach((track, index) => {
      if (index < rule.lookaheadBars) {
        this.loadBuffer(track, { priority: 'low', preload: true })
          .catch(error => {
            this.dispatchEvent(new CustomEvent('preload_error', {
              detail: { slot, track, error }
            }));
          });
      }
    });
  }

  /**
   * Get a loaded buffer from cache
   */
  getBuffer(url: string): AudioBuffer | null {
    const entry = this.bufferCache.get(this.getCacheKey(url));
    if (entry && entry.status === 'loaded' && entry.buffer) {
      entry.lastUsed = Date.now();
      return entry.buffer;
    }
    return null;
  }

  /**
   * Check if a buffer is loaded
   */
  isLoaded(url: string): boolean {
    const entry = this.bufferCache.get(this.getCacheKey(url));
    return entry?.status === 'loaded' && entry.buffer !== null;
  }

  /**
   * Get loading progress for a URL
   */
  getLoadProgress(url: string): number {
    const entry = this.bufferCache.get(this.getCacheKey(url));
    return entry?.loadProgress || 0;
  }

  /**
   * Set preload rules for a slot
   */
  setPreloadRule(slot: AudioSlot, rule: Partial<PreloadRule>): void {
    const existingRule = this.preloadRules.get(slot) || {
      slot,
      lookaheadBars: 2,
      maxCacheSize: 10 * 1024 * 1024, // 10MB per slot
      autoEvict: true,
    };

    this.preloadRules.set(slot, { ...existingRule, ...rule });
  }

  /**
   * Start loading a buffer
   */
  private async startLoad(entry: BufferCacheEntry, options: BufferLoadOptions): Promise<AudioBuffer> {
    entry.status = 'loading';
    entry.loadStartTime = Date.now();
    entry.loadProgress = 0;
    entry.error = null;

    try {
      // Add to queue if too many concurrent loads
      if (this.activeLoads.size >= this.maxConcurrentLoads) {
        return this.queueLoad(entry.url, options);
      }

      this.activeLoads.add(entry.id);

      // Fetch with progress tracking
      const buffer = await this.fetchAndDecodeBuffer(entry, options);

      entry.buffer = buffer;
      entry.status = 'loaded';
      entry.loadEndTime = Date.now();
      entry.loadProgress = 1;
      entry.size = this.calculateBufferSize(buffer);

      this.dispatchEvent(new CustomEvent('buffer_loaded', {
        detail: {
          url: entry.url,
          buffer,
          loadTime: entry.loadEndTime - entry.loadStartTime
        }
      }));

      // Check if we need to evict old buffers
      this.maybeEvictBuffers();

      return buffer;

    } catch (error) {
      entry.status = 'error';
      entry.error = error as Error;
      entry.retryCount++;

      this.dispatchEvent(new CustomEvent('buffer_error', {
        detail: { url: entry.url, error }
      }));

      throw error;

    } finally {
      this.activeLoads.delete(entry.id);
      this.processQueue();
    }
  }

  /**
   * Fetch and decode audio buffer with progress tracking
   */
  private async fetchAndDecodeBuffer(entry: BufferCacheEntry, options: BufferLoadOptions): Promise<AudioBuffer> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), options.timeout);

    try {
      const response = await fetch(entry.url, {
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const contentLength = response.headers.get('content-length');
      const total = contentLength ? parseInt(contentLength, 10) : 0;

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Failed to get response reader');
      }

      const chunks: Uint8Array[] = [];
      let received = 0;

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        chunks.push(value);
        received += value.length;

        if (total > 0) {
          entry.loadProgress = received / total;
          this.dispatchEvent(new CustomEvent('buffer_progress', {
            detail: { url: entry.url, progress: entry.loadProgress }
          }));
        }
      }

      // Combine chunks
      const arrayBuffer = new Uint8Array(received);
      let offset = 0;
      for (const chunk of chunks) {
        arrayBuffer.set(chunk, offset);
        offset += chunk.length;
      }

      // Decode audio data
      const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer.buffer);
      return audioBuffer;

    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Queue a load for later processing
   */
  private async queueLoad(url: string, options: BufferLoadOptions): Promise<AudioBuffer> {
    const cacheKey = this.getCacheKey(url);

    if (!this.loadQueue.includes(cacheKey)) {
      this.loadQueue.push(cacheKey);
      // Sort queue by priority
      this.loadQueue.sort((a, b) => {
        const entryA = this.bufferCache.get(a);
        const entryB = this.bufferCache.get(b);
        return (entryB?.priority || 0) - (entryA?.priority || 0);
      });
    }

    return this.waitForLoad(cacheKey);
  }

  /**
   * Wait for a buffer to finish loading
   */
  private async waitForLoad(cacheKey: string): Promise<AudioBuffer> {
    return new Promise((resolve, reject) => {
      const checkStatus = () => {
        const entry = this.bufferCache.get(cacheKey);
        if (!entry) {
          reject(new Error('Buffer entry not found'));
          return;
        }

        if (entry.status === 'loaded' && entry.buffer) {
          resolve(entry.buffer);
        } else if (entry.status === 'error') {
          reject(entry.error || new Error('Failed to load buffer'));
        } else {
          // Still loading, check again soon
          setTimeout(checkStatus, 100);
        }
      };

      checkStatus();
    });
  }

  /**
   * Process the load queue
   */
  private processQueue(): void {
    while (this.loadQueue.length > 0 && this.activeLoads.size < this.maxConcurrentLoads) {
      const cacheKey = this.loadQueue.shift()!;
      const entry = this.bufferCache.get(cacheKey);

      if (entry && entry.status === 'loading') {
        // This will be handled by the existing load promise
        continue;
      }

      if (entry && entry.status === 'idle') {
        this.startLoad(entry, {
          priority: 'normal',
          timeout: 30000,
          retries: 3,
          preload: true,
        }).catch(() => {
          // Error already handled in startLoad
        });
      }
    }
  }

  /**
   * Maybe evict old buffers to stay under cache size limit
   */
  private maybeEvictBuffers(): void {
    const totalSize = this.getTotalCacheSize();

    if (totalSize <= this.maxCacheSize) return;

    // Sort entries by last used time (oldest first)
    const entries = Array.from(this.bufferCache.values())
      .filter(entry => entry.status === 'loaded')
      .sort((a, b) => a.lastUsed - b.lastUsed);

    let freedSize = 0;
    const targetSize = this.maxCacheSize * 0.8; // Free up to 80% of limit

    for (const entry of entries) {
      if (totalSize - freedSize <= targetSize) break;

      this.disposeBuffer(entry.id);
      freedSize += entry.size;
    }
  }

  /**
   * Calculate buffer size in bytes
   */
  private calculateBufferSize(buffer: AudioBuffer): number {
    return buffer.numberOfChannels * buffer.length * 4; // 32-bit float
  }

  /**
   * Get total cache size
   */
  private getTotalCacheSize(): number {
    return Array.from(this.bufferCache.values())
      .filter(entry => entry.status === 'loaded')
      .reduce((total, entry) => total + entry.size, 0);
  }

  /**
   * Initialize default preload rules
   */
  private initializePreloadRules(): void {
    const slots = [AudioSlot.DRUMS, AudioSlot.BASS, AudioSlot.MELODY, AudioSlot.SFX];

    slots.forEach(slot => {
      this.setPreloadRule(slot, {
        lookaheadBars: 2,
        maxCacheSize: 10 * 1024 * 1024, // 10MB per slot
        autoEvict: true,
      });
    });
  }

  /**
   * Start periodic cleanup
   */
  private startCleanupInterval(): void {
    this.cleanupInterval = window.setInterval(() => {
      this.cleanupExpiredEntries();
    }, 60000); // Every minute
  }

  /**
   * Clean up expired cache entries
   */
  private cleanupExpiredEntries(): void {
    const now = Date.now();
    const maxAge = 10 * 60 * 1000; // 10 minutes

    this.bufferCache.forEach((entry, key) => {
      if (entry.status === 'loaded' && now - entry.lastUsed > maxAge) {
        this.disposeBuffer(key);
      }
    });
  }

  /**
   * Create cache entry
   */
  private createCacheEntry(url: string, priority: string): BufferCacheEntry {
    const priorityMap = { low: 1, normal: 5, high: 10 };

    return {
      id: this.getCacheKey(url),
      url,
      buffer: null,
      status: 'idle',
      loadProgress: 0,
      error: null,
      lastUsed: Date.now(),
      loadStartTime: 0,
      loadEndTime: 0,
      priority: priorityMap[priority as keyof typeof priorityMap] || 5,
      retryCount: 0,
      size: 0,
    };
  }

  /**
   * Get cache key for URL
   */
  private getCacheKey(url: string): string {
    return btoa(url).replace(/[^a-zA-Z0-9]/g, '');
  }

  /**
   * Dispose a buffer
   */
  disposeBuffer(key: string): void {
    const entry = this.bufferCache.get(key);
    if (entry) {
      entry.status = 'disposed';
      entry.buffer = null;
      this.bufferCache.delete(key);
    }
  }

  /**
   * Clear all buffers
   */
  clearCache(): void {
    this.bufferCache.clear();
    this.loadQueue.length = 0;
    this.activeLoads.clear();
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): {
    totalEntries: number;
    loadedEntries: number;
    totalSize: number;
    cacheHitRate: number;
  } {
    const entries = Array.from(this.bufferCache.values());
    const loaded = entries.filter(e => e.status === 'loaded');

    return {
      totalEntries: entries.length,
      loadedEntries: loaded.length,
      totalSize: this.getTotalCacheSize(),
      cacheHitRate: loaded.length / Math.max(entries.length, 1),
    };
  }

  dispose(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }

    this.clearCache();
  }
}