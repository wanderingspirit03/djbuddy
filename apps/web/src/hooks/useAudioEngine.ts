'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { AudioSlot, AudioTrack } from '@djbuddy/shared';

interface UseAudioEngineReturn {
  audioEngine: any | null;
  isInitialized: boolean;
  isPlaying: boolean;
  currentBar: number;
  bpm: number;
  masterVolume: number;
  getSlotsState: () => Map<AudioSlot, any>;
  initialize: () => Promise<void>;
  togglePlayback: () => void;
  setMasterVolume: (volume: number) => void;
  setSlotVolume: (slot: AudioSlot, volume: number) => void;
  setSlotMute: (slot: AudioSlot, muted: boolean) => void;
  loadTrack: (slot: AudioSlot, track: AudioTrack) => Promise<void>;
  crossfadeSlots: (fromSlot: AudioSlot, toSlot: AudioSlot) => void;
  scheduleTrackChange: (slot: AudioSlot, trackId: string, atBar?: number) => string;
  error: string | null;
}

export const useAudioEngine = (): UseAudioEngineReturn => {
  const [audioEngine, setAudioEngine] = useState<any | null>(null);
  const [scheduler, setScheduler] = useState<any | null>(null);
  const [bufferManager, setBufferManager] = useState<any | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentBar, setCurrentBar] = useState(0);
  const [bpm, setBpm] = useState(120);
  const [masterVolume, setMasterVolumeState] = useState(0.8);
  const [slotsState, setSlotsState] = useState<Map<AudioSlot, any>>(new Map());
  const [error, setError] = useState<string | null>(null);

  const audioEngineRef = useRef<any | null>(null);
  const schedulerRef = useRef<any | null>(null);
  const bufferManagerRef = useRef<any | null>(null);

  // Initialize audio engine
  const initialize = useCallback(async () => {
    if (isInitialized || typeof window === 'undefined') return;

    try {
      setError(null);

      // Dynamically import audio engine classes (client-side only)
      const { AudioEngine } = await import('../lib/audio/AudioEngine');
      const { BarSyncScheduler } = await import('../lib/audio/BarSyncScheduler');
      const { AudioBufferManager } = await import('../lib/audio/AudioBufferManager');

      // Create audio engine
      const engine = new AudioEngine({
        sampleRate: 44100,
        bufferSize: 2048,
        crossfadeDuration: 60,
        lookaheadTime: 100,
        masterVolume: 0.8,
        enableLevelMeters: true,
      });

      await engine.initialize();

      // Create scheduler
      const sync = new BarSyncScheduler(engine, {
        bpm: 120,
        beatsPerBar: 4,
        lookaheadBars: 2,
        syncBoundaries: [4, 8],
      });

      // Create buffer manager
      const bufMgr = new AudioBufferManager(
        engine.context!,
        50 * 1024 * 1024 // 50MB cache
      );

      // Set up event listeners
      engine.addEventListener('bar_changed', (event: Event) => {
        const customEvent = event as CustomEvent;
        setCurrentBar(customEvent.detail.data.bar);
      });

      engine.addEventListener('playback_started', () => {
        setIsPlaying(true);
      });

      engine.addEventListener('playback_stopped', () => {
        setIsPlaying(false);
      });

      engine.addEventListener('level_meter_update', () => {
        // Update slots state to trigger re-render with new level data
        setSlotsState(new Map(engine.getAllSlotsState()));
      });

      engine.addEventListener('error', (event: Event) => {
        const customEvent = event as CustomEvent;
        setError(customEvent.detail.data.message);
      });

      // Store references
      audioEngineRef.current = engine;
      schedulerRef.current = sync;
      bufferManagerRef.current = bufMgr;

      setAudioEngine(engine);
      setScheduler(sync);
      setBufferManager(bufMgr);
      setIsInitialized(true);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to initialize audio engine';
      setError(errorMessage);
      console.error('Audio engine initialization failed:', err);
    }
  }, [isInitialized]);

  // Toggle playback
  const togglePlayback = useCallback(() => {
    if (!audioEngine) return;

    if (isPlaying) {
      audioEngine.stop();
      scheduler?.stop();
    } else {
      audioEngine.start();
      scheduler?.start();
    }
  }, [audioEngine, scheduler, isPlaying]);

  // Set master volume
  const setMasterVolume = useCallback((volume: number) => {
    if (!audioEngine) return;
    audioEngine.setMasterVolume(volume);
    setMasterVolumeState(volume);
  }, [audioEngine]);

  // Set slot volume
  const setSlotVolume = useCallback((slot: AudioSlot, volume: number) => {
    if (!audioEngine) return;
    audioEngine.setSlotVolume(slot, volume);
    setSlotsState(new Map(audioEngine.getAllSlotsState()));
  }, [audioEngine]);

  // Set slot mute
  const setSlotMute = useCallback((slot: AudioSlot, muted: boolean) => {
    if (!audioEngine) return;
    audioEngine.setSlotMute(slot, muted);
    setSlotsState(new Map(audioEngine.getAllSlotsState()));
  }, [audioEngine]);

  // Load track
  const loadTrack = useCallback(async (slot: AudioSlot, track: AudioTrack) => {
    if (!audioEngine || !bufferManager) return;

    try {
      setError(null);
      await audioEngine.loadTrack(slot, track);
      setSlotsState(new Map(audioEngine.getAllSlotsState()));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load track';
      setError(errorMessage);
      throw err;
    }
  }, [audioEngine, bufferManager]);

  // Crossfade slots
  const crossfadeSlots = useCallback((fromSlot: AudioSlot, toSlot: AudioSlot) => {
    if (!audioEngine) return;
    audioEngine.crossfadeSlots(fromSlot, toSlot);
  }, [audioEngine]);

  // Schedule track change
  const scheduleTrackChange = useCallback((slot: AudioSlot, trackId: string, atBar?: number): string => {
    if (!scheduler) return '';
    return scheduler.scheduleTrackChange(slot, trackId, { atBar });
  }, [scheduler]);

  // Get slots state
  const getSlotsState = useCallback(() => {
    return audioEngine?.getAllSlotsState() || new Map();
  }, [audioEngine, slotsState]);

  // Update slots state periodically
  useEffect(() => {
    if (!audioEngine) return;

    const interval = setInterval(() => {
      setSlotsState(new Map(audioEngine.getAllSlotsState()));
    }, 100); // Update every 100ms

    return () => clearInterval(interval);
  }, [audioEngine]);

  // Auto-initialize on mount (client-side only)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      initialize();
    }
  }, [initialize]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioEngineRef.current) {
        audioEngineRef.current.dispose();
      }
      if (schedulerRef.current) {
        schedulerRef.current.dispose();
      }
      if (bufferManagerRef.current) {
        bufferManagerRef.current.dispose();
      }
    };
  }, []);

  return {
    audioEngine,
    isInitialized,
    isPlaying,
    currentBar,
    bpm,
    masterVolume,
    getSlotsState,
    initialize,
    togglePlayback,
    setMasterVolume,
    setSlotVolume,
    setSlotMute,
    loadTrack,
    crossfadeSlots,
    scheduleTrackChange,
    error,
  };
};