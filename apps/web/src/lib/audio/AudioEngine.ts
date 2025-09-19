import { AudioSlot, AudioTrack, BarEvent, CrossfadeConfig } from '@djbuddy/shared';

export interface AudioEngineConfig {
  sampleRate: number;
  bufferSize: number;
  crossfadeDuration: number;
  lookaheadTime: number;
  masterVolume: number;
  enableLevelMeters: boolean;
}

export interface AudioSlotManager {
  slot: AudioSlot;
  track: AudioTrack | null;
  buffer: AudioBuffer | null;
  sourceNode: AudioBufferSourceNode | null;
  gainNode: GainNode;
  analyserNode: AnalyserNode;
  volume: number;
  isMuted: boolean;
  isPlaying: boolean;
  levelMeterData: {
    peak: number;
    rms: number;
  };
}

export type AudioEngineEventType =
  | 'bar_changed'
  | 'track_loaded'
  | 'track_started'
  | 'track_ended'
  | 'crossfade_started'
  | 'crossfade_completed'
  | 'level_meter_update'
  | 'playback_started'
  | 'playback_stopped'
  | 'error';

export interface AudioEngineEvent {
  type: AudioEngineEventType;
  data?: any;
  slot?: AudioSlot;
  timestamp: number;
}

export class AudioEngine extends EventTarget {
  private audioContext: AudioContext | null = null;
  private masterGainNode: GainNode | null = null;
  private slots: Map<AudioSlot, AudioSlotManager> = new Map();
  private config: AudioEngineConfig;
  private isInitialized = false;
  private isPlaying = false;
  private startTime = 0;
  private currentBPM = 120;
  private currentBar = 0;
  private scheduledEvents: BarEvent[] = [];
  private animationFrameId: number | null = null;
  private levelMeterUpdateInterval: number | null = null;

  constructor(config: Partial<AudioEngineConfig> = {}) {
    super();
    this.config = {
      sampleRate: 44100,
      bufferSize: 2048,
      crossfadeDuration: 60, // 60ms
      lookaheadTime: 100, // 100ms
      masterVolume: 0.8,
      enableLevelMeters: true,
      ...config,
    };
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Create AudioContext
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: this.config.sampleRate,
      });

      // Create master gain node
      this.masterGainNode = this.audioContext.createGain();
      this.masterGainNode.gain.value = this.config.masterVolume;
      this.masterGainNode.connect(this.audioContext.destination);

      // Initialize audio slots
      this.initializeSlots();

      this.isInitialized = true;
      this.emitEvent('initialized');
    } catch (error) {
      this.emitError('Failed to initialize audio engine', error);
      throw error;
    }
  }

  private initializeSlots(): void {
    if (!this.audioContext || !this.masterGainNode) return;

    const slots = [AudioSlot.DRUMS, AudioSlot.BASS, AudioSlot.MELODY, AudioSlot.SFX];

    slots.forEach(slot => {
      const gainNode = this.audioContext!.createGain();
      const analyserNode = this.audioContext!.createAnalyser();

      gainNode.connect(analyserNode);
      analyserNode.connect(this.masterGainNode!);

      // Configure analyser for level meters
      analyserNode.fftSize = 256;
      analyserNode.smoothingTimeConstant = 0.8;

      const slotManager: AudioSlotManager = {
        slot,
        track: null,
        buffer: null,
        sourceNode: null,
        gainNode,
        analyserNode,
        volume: 1.0,
        isMuted: false,
        isPlaying: false,
        levelMeterData: { peak: 0, rms: 0 }
      };

      this.slots.set(slot, slotManager);
    });
  }

  async loadTrack(slot: AudioSlot, track: AudioTrack): Promise<void> {
    if (!this.isInitialized || !this.audioContext) {
      throw new Error('Audio engine not initialized');
    }

    const slotManager = this.slots.get(slot);
    if (!slotManager) {
      throw new Error(`Invalid slot: ${slot}`);
    }

    try {
      // Stop any currently playing track in this slot
      this.stopSlot(slot);

      // Fetch and decode audio data
      const response = await fetch(track.url);
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);

      // Update slot manager
      slotManager.track = track;
      slotManager.buffer = audioBuffer;
      slotManager.volume = track.volume;
      slotManager.isMuted = track.muted;

      this.emitEvent('track_loaded', { slot, track });
    } catch (error) {
      this.emitError(`Failed to load track for ${slot}`, error);
      throw error;
    }
  }

  playSlot(slot: AudioSlot, startTime?: number): void {
    if (!this.audioContext) return;

    const slotManager = this.slots.get(slot);
    if (!slotManager || !slotManager.buffer || slotManager.isPlaying) return;

    try {
      // Create new source node
      const sourceNode = this.audioContext.createBufferSource();
      sourceNode.buffer = slotManager.buffer;
      sourceNode.loop = true; // Loop tracks for continuous playback

      // Connect to gain node
      sourceNode.connect(slotManager.gainNode);

      // Set volume and mute state
      slotManager.gainNode.gain.value = slotManager.isMuted ? 0 : slotManager.volume;

      // Start playback
      const when = startTime || this.audioContext.currentTime;
      sourceNode.start(when);

      // Update slot state
      slotManager.sourceNode = sourceNode;
      slotManager.isPlaying = true;

      // Handle source ending
      sourceNode.onended = () => {
        if (slotManager.sourceNode === sourceNode) {
          slotManager.isPlaying = false;
          slotManager.sourceNode = null;
          this.emitEvent('track_ended', { slot, track: slotManager.track });
        }
      };

      this.emitEvent('track_started', { slot, track: slotManager.track });
    } catch (error) {
      this.emitError(`Failed to play slot ${slot}`, error);
    }
  }

  stopSlot(slot: AudioSlot): void {
    const slotManager = this.slots.get(slot);
    if (!slotManager || !slotManager.isPlaying) return;

    try {
      if (slotManager.sourceNode) {
        slotManager.sourceNode.stop();
        slotManager.sourceNode = null;
      }
      slotManager.isPlaying = false;
      this.emitEvent('track_ended', { slot, track: slotManager.track });
    } catch (error) {
      this.emitError(`Failed to stop slot ${slot}`, error);
    }
  }

  crossfadeSlots(fromSlot: AudioSlot, toSlot: AudioSlot, duration?: number): void {
    if (!this.audioContext) return;

    const fadeTime = duration || this.config.crossfadeDuration;
    const now = this.audioContext.currentTime;
    const fadeDurationSeconds = fadeTime / 1000;

    const fromManager = this.slots.get(fromSlot);
    const toManager = this.slots.get(toSlot);

    if (!fromManager || !toManager) return;

    this.emitEvent('crossfade_started', { fromSlot, toSlot });

    // Fade out the from slot
    if (fromManager.isPlaying && fromManager.gainNode) {
      fromManager.gainNode.gain.setValueAtTime(fromManager.volume, now);
      fromManager.gainNode.gain.linearRampToValueAtTime(0, now + fadeDurationSeconds);

      // Stop the from slot after fade
      setTimeout(() => {
        this.stopSlot(fromSlot);
      }, fadeTime);
    }

    // Fade in the to slot
    if (toManager.buffer && !toManager.isPlaying) {
      // Start with zero volume
      toManager.gainNode.gain.setValueAtTime(0, now);

      // Start playback
      this.playSlot(toSlot, now);

      // Fade in
      toManager.gainNode.gain.linearRampToValueAtTime(
        toManager.isMuted ? 0 : toManager.volume,
        now + fadeDurationSeconds
      );
    }

    // Emit completion event
    setTimeout(() => {
      this.emitEvent('crossfade_completed', { fromSlot, toSlot });
    }, fadeTime);
  }

  scheduleAtBar(event: BarEvent): void {
    this.scheduledEvents.push(event);
    this.scheduledEvents.sort((a, b) => a.targetBar - b.targetBar);
  }

  setSlotVolume(slot: AudioSlot, volume: number): void {
    const slotManager = this.slots.get(slot);
    if (!slotManager) return;

    slotManager.volume = Math.max(0, Math.min(1, volume));
    if (!slotManager.isMuted && slotManager.gainNode) {
      slotManager.gainNode.gain.value = slotManager.volume;
    }
  }

  setSlotMute(slot: AudioSlot, muted: boolean): void {
    const slotManager = this.slots.get(slot);
    if (!slotManager) return;

    slotManager.isMuted = muted;
    if (slotManager.gainNode) {
      slotManager.gainNode.gain.value = muted ? 0 : slotManager.volume;
    }
  }

  setMasterVolume(volume: number): void {
    this.config.masterVolume = Math.max(0, Math.min(1, volume));
    if (this.masterGainNode) {
      this.masterGainNode.gain.value = this.config.masterVolume;
    }
  }

  setBPM(bpm: number): void {
    this.currentBPM = Math.max(60, Math.min(200, bpm));
  }

  start(): void {
    if (!this.audioContext || this.isPlaying) return;

    this.startTime = this.audioContext.currentTime;
    this.isPlaying = true;
    this.currentBar = 0;

    // Start the timing loop
    this.startTimingLoop();

    // Start level meter updates if enabled
    if (this.config.enableLevelMeters) {
      this.startLevelMeterUpdates();
    }

    this.emitEvent('playback_started');
  }

  stop(): void {
    if (!this.isPlaying) return;

    this.isPlaying = false;

    // Stop all slots
    this.slots.forEach((_, slot) => this.stopSlot(slot));

    // Stop timing loop
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    // Stop level meter updates
    if (this.levelMeterUpdateInterval) {
      clearInterval(this.levelMeterUpdateInterval);
      this.levelMeterUpdateInterval = null;
    }

    this.emitEvent('playback_stopped');
  }

  private startTimingLoop(): void {
    const updateTiming = () => {
      if (!this.isPlaying || !this.audioContext) return;

      const elapsed = this.audioContext.currentTime - this.startTime;
      const barDuration = (60 / this.currentBPM) * 4; // 4 beats per bar
      const newBar = Math.floor(elapsed / barDuration);

      if (newBar !== this.currentBar) {
        this.currentBar = newBar;
        this.emitEvent('bar_changed', { bar: this.currentBar, elapsed });
        this.processScheduledEvents();
      }

      this.animationFrameId = requestAnimationFrame(updateTiming);
    };

    updateTiming();
  }

  private processScheduledEvents(): void {
    const currentEvents = this.scheduledEvents.filter(event =>
      event.targetBar === this.currentBar && !event.scheduled
    );

    currentEvents.forEach(event => {
      event.scheduled = true;

      switch (event.type) {
        case 'change':
          if (event.slot && event.trackId) {
            // Handle track changes
            // This would need to be connected to the track loading system
          }
          break;
        case 'speech':
          if (event.speechText) {
            // Handle speech events
            // This would need to be connected to the conversation system
          }
          break;
        case 'effect':
          if (event.slot) {
            // Handle effects
          }
          break;
      }
    });

    // Remove processed events
    this.scheduledEvents = this.scheduledEvents.filter(event => !event.scheduled);
  }

  private startLevelMeterUpdates(): void {
    this.levelMeterUpdateInterval = window.setInterval(() => {
      this.updateLevelMeters();
    }, 50); // Update every 50ms
  }

  private updateLevelMeters(): void {
    this.slots.forEach((slotManager, slot) => {
      if (!slotManager.isPlaying || !slotManager.analyserNode) return;

      const dataArray = new Uint8Array(slotManager.analyserNode.frequencyBinCount);
      slotManager.analyserNode.getByteFrequencyData(dataArray);

      // Calculate RMS and peak
      let sum = 0;
      let peak = 0;

      for (let i = 0; i < dataArray.length; i++) {
        const value = dataArray[i] / 255;
        sum += value * value;
        peak = Math.max(peak, value);
      }

      const rms = Math.sqrt(sum / dataArray.length);

      slotManager.levelMeterData = { peak, rms };

      this.emitEvent('level_meter_update', {
        slot,
        peak,
        rms,
        timestamp: Date.now()
      });
    });
  }

  private emitEvent(type: AudioEngineEventType, data?: any): void {
    const event = new CustomEvent(type, {
      detail: {
        type,
        data,
        timestamp: Date.now()
      }
    });
    this.dispatchEvent(event);
  }

  private emitError(message: string, error?: any): void {
    this.emitEvent('error', { message, error });
  }

  // Getters
  get initialized(): boolean { return this.isInitialized; }
  get playing(): boolean { return this.isPlaying; }
  get bpm(): number { return this.currentBPM; }
  get bar(): number { return this.currentBar; }
  get masterVolume(): number { return this.config.masterVolume; }
  get context(): AudioContext | null { return this.audioContext; }

  getSlotState(slot: AudioSlot): AudioSlotManager | undefined {
    return this.slots.get(slot);
  }

  getAllSlotsState(): Map<AudioSlot, AudioSlotManager> {
    return new Map(this.slots);
  }

  async dispose(): Promise<void> {
    this.stop();

    if (this.audioContext) {
      await this.audioContext.close();
      this.audioContext = null;
    }

    this.isInitialized = false;
    this.slots.clear();
    this.scheduledEvents.length = 0;
  }
}