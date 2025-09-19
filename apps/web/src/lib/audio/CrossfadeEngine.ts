import { AudioSlot } from '@djbuddy/shared';

export interface CrossfadeOptions {
  duration: number; // Duration in milliseconds (40-80ms typical)
  curve: 'linear' | 'exponential' | 'logarithmic';
  barAligned: boolean; // Whether to align crossfade to bar boundaries
  preserveEnergy: boolean; // Whether to use equal-power crossfading
}

export interface CrossfadeState {
  isActive: boolean;
  fromSlot: AudioSlot | null;
  toSlot: AudioSlot | null;
  startTime: number;
  endTime: number;
  progress: number; // 0-1
  options: CrossfadeOptions;
}

export class CrossfadeEngine extends EventTarget {
  private audioContext: AudioContext;
  private activeCrossfades: Map<string, CrossfadeState> = new Map();
  private animationFrameId: number | null = null;
  private defaultOptions: CrossfadeOptions = {
    duration: 60,
    curve: 'exponential',
    barAligned: true,
    preserveEnergy: true,
  };

  constructor(audioContext: AudioContext) {
    super();
    this.audioContext = audioContext;
  }

  /**
   * Execute a crossfade between two audio slots
   */
  crossfade(
    fromGainNode: GainNode | null,
    toGainNode: GainNode | null,
    fromSlot: AudioSlot,
    toSlot: AudioSlot,
    options: Partial<CrossfadeOptions> = {}
  ): string {
    const crossfadeId = this.generateCrossfadeId();
    const finalOptions = { ...this.defaultOptions, ...options };
    const duration = finalOptions.duration / 1000; // Convert to seconds
    const startTime = this.audioContext.currentTime;
    const endTime = startTime + duration;

    // Create crossfade state
    const crossfadeState: CrossfadeState = {
      isActive: true,
      fromSlot,
      toSlot,
      startTime,
      endTime,
      progress: 0,
      options: finalOptions,
    };

    this.activeCrossfades.set(crossfadeId, crossfadeState);

    // Execute the crossfade
    this.executeCrossfade(fromGainNode, toGainNode, crossfadeState, crossfadeId);

    // Start monitoring if not already running
    if (!this.animationFrameId) {
      this.startMonitoring();
    }

    this.dispatchEvent(new CustomEvent('crossfade_started', {
      detail: { crossfadeId, fromSlot, toSlot, options: finalOptions }
    }));

    return crossfadeId;
  }

  /**
   * Execute immediate crossfade using WebAudio scheduling
   */
  private executeCrossfade(
    fromGainNode: GainNode | null,
    toGainNode: GainNode | null,
    state: CrossfadeState,
    crossfadeId: string
  ): void {
    const { startTime, endTime, options } = state;
    const duration = endTime - startTime;

    // Create crossfade curves
    const curves = this.createCrossfadeCurves(options.curve, options.preserveEnergy);

    if (fromGainNode) {
      // Schedule fade out
      const fromCurrentValue = fromGainNode.gain.value;
      this.applyCurve(fromGainNode.gain, curves.fadeOut, startTime, duration, fromCurrentValue, 0);
    }

    if (toGainNode) {
      // Schedule fade in
      const toCurrentValue = toGainNode.gain.value;
      this.applyCurve(toGainNode.gain, curves.fadeIn, startTime, duration, 0, toCurrentValue);
    }

    // Schedule completion callback
    setTimeout(() => {
      this.completeCrossfade(crossfadeId);
    }, options.duration);
  }

  /**
   * Create crossfade curves based on curve type
   */
  private createCrossfadeCurves(curve: string, preserveEnergy: boolean): {
    fadeOut: number[];
    fadeIn: number[];
  } {
    const samples = 64; // Number of curve points
    const fadeOut = new Array(samples);
    const fadeIn = new Array(samples);

    for (let i = 0; i < samples; i++) {
      const x = i / (samples - 1); // Normalized position 0-1

      let outValue: number;
      let inValue: number;

      switch (curve) {
        case 'linear':
          outValue = 1 - x;
          inValue = x;
          break;
        case 'exponential':
          outValue = Math.pow(1 - x, 2);
          inValue = Math.pow(x, 2);
          break;
        case 'logarithmic':
          outValue = Math.sqrt(1 - x);
          inValue = Math.sqrt(x);
          break;
        default:
          outValue = 1 - x;
          inValue = x;
      }

      if (preserveEnergy) {
        // Equal-power crossfading maintains constant energy
        outValue = Math.cos(x * Math.PI / 2);
        inValue = Math.sin(x * Math.PI / 2);
      }

      fadeOut[i] = outValue;
      fadeIn[i] = inValue;
    }

    return { fadeOut, fadeIn };
  }

  /**
   * Apply a curve to an AudioParam over time
   */
  private applyCurve(
    audioParam: AudioParam,
    curve: number[],
    startTime: number,
    duration: number,
    startValue: number,
    endValue: number
  ): void {
    // Set initial value
    audioParam.setValueAtTime(startValue, startTime);

    // Apply curve points
    curve.forEach((value, index) => {
      const time = startTime + (index / (curve.length - 1)) * duration;
      const scaledValue = startValue + (endValue - startValue) * value;
      audioParam.linearRampToValueAtTime(scaledValue, time);
    });
  }

  /**
   * Monitor active crossfades and update progress
   */
  private startMonitoring(): void {
    const updateProgress = () => {
      const currentTime = this.audioContext.currentTime;
      let hasActiveCrossfades = false;

      this.activeCrossfades.forEach((state, crossfadeId) => {
        if (!state.isActive) return;

        hasActiveCrossfades = true;
        const progress = Math.min(1, (currentTime - state.startTime) / (state.endTime - state.startTime));
        state.progress = progress;

        this.dispatchEvent(new CustomEvent('crossfade_progress', {
          detail: { crossfadeId, progress, fromSlot: state.fromSlot, toSlot: state.toSlot }
        }));
      });

      if (hasActiveCrossfades) {
        this.animationFrameId = requestAnimationFrame(updateProgress);
      } else {
        this.animationFrameId = null;
      }
    };

    updateProgress();
  }

  /**
   * Complete a crossfade
   */
  private completeCrossfade(crossfadeId: string): void {
    const state = this.activeCrossfades.get(crossfadeId);
    if (!state) return;

    state.isActive = false;
    state.progress = 1;

    this.dispatchEvent(new CustomEvent('crossfade_completed', {
      detail: {
        crossfadeId,
        fromSlot: state.fromSlot,
        toSlot: state.toSlot,
        duration: state.options.duration
      }
    }));

    // Clean up after a short delay
    setTimeout(() => {
      this.activeCrossfades.delete(crossfadeId);
    }, 1000);
  }

  /**
   * Cancel an active crossfade
   */
  cancelCrossfade(crossfadeId: string): boolean {
    const state = this.activeCrossfades.get(crossfadeId);
    if (!state || !state.isActive) return false;

    state.isActive = false;

    this.dispatchEvent(new CustomEvent('crossfade_cancelled', {
      detail: { crossfadeId, fromSlot: state.fromSlot, toSlot: state.toSlot }
    }));

    this.activeCrossfades.delete(crossfadeId);
    return true;
  }

  /**
   * Quick crossfade with preset optimized for bar-synchronized mixing
   */
  barSyncCrossfade(
    fromGainNode: GainNode | null,
    toGainNode: GainNode | null,
    fromSlot: AudioSlot,
    toSlot: AudioSlot
  ): string {
    return this.crossfade(fromGainNode, toGainNode, fromSlot, toSlot, {
      duration: 50, // Fast crossfade for tight timing
      curve: 'exponential',
      barAligned: true,
      preserveEnergy: true,
    });
  }

  /**
   * Smooth crossfade with longer duration for musical transitions
   */
  smoothCrossfade(
    fromGainNode: GainNode | null,
    toGainNode: GainNode | null,
    fromSlot: AudioSlot,
    toSlot: AudioSlot,
    duration: number = 80
  ): string {
    return this.crossfade(fromGainNode, toGainNode, fromSlot, toSlot, {
      duration,
      curve: 'logarithmic',
      barAligned: false,
      preserveEnergy: true,
    });
  }

  /**
   * Create a custom crossfade curve
   */
  static createCustomCurve(points: number[]): number[] {
    // Normalize points to 0-1 range
    const max = Math.max(...points);
    const min = Math.min(...points);
    const range = max - min;

    return points.map(point => (point - min) / range);
  }

  /**
   * Generate unique crossfade ID
   */
  private generateCrossfadeId(): string {
    return `crossfade_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Getters
  get activeCrossfadeCount(): number {
    return Array.from(this.activeCrossfades.values()).filter(state => state.isActive).length;
  }

  getActiveCrossfades(): CrossfadeState[] {
    return Array.from(this.activeCrossfades.values()).filter(state => state.isActive);
  }

  getCrossfadeState(crossfadeId: string): CrossfadeState | undefined {
    return this.activeCrossfades.get(crossfadeId);
  }

  dispose(): void {
    // Cancel all active crossfades
    this.activeCrossfades.forEach((_, crossfadeId) => {
      this.cancelCrossfade(crossfadeId);
    });

    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    this.activeCrossfades.clear();
  }
}