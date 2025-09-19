'use client';

import { useState, useCallback, useEffect } from 'react';
import { AudioSlot } from '@djbuddy/shared';
import { useAudioEngine } from '../hooks/useAudioEngine';
import { musicAPI } from '../lib/api-client';

interface MusicCreationStudioProps {
  currentBar: number;
  isPlaying: boolean;
  onBarChange: (bar: number) => void;
  onPlayStateChange: (playing: boolean) => void;
}

interface LoadedTrack {
  trackId: string;
  streamUrl: string;
  meta: {
    duration: number;
    bpm: number;
    bars: number;
    key?: string;
    style?: string;
  };
  prompt: string;
}

export function MusicCreationStudio({
  currentBar,
  isPlaying,
  onBarChange,
  onPlayStateChange,
}: MusicCreationStudioProps) {
  const audioEngine = useAudioEngine();
  const [loadedTracks, setLoadedTracks] = useState<Record<AudioSlot, LoadedTrack | null>>({
    [AudioSlot.DRUMS]: null,
    [AudioSlot.BASS]: null,
    [AudioSlot.MELODY]: null,
    [AudioSlot.SFX]: null,
  });
  const [generating, setGenerating] = useState<Record<AudioSlot, boolean>>({
    [AudioSlot.DRUMS]: false,
    [AudioSlot.BASS]: false,
    [AudioSlot.MELODY]: false,
    [AudioSlot.SFX]: false,
  });
  const [loadingAudio, setLoadingAudio] = useState<Record<AudioSlot, boolean>>({
    [AudioSlot.DRUMS]: false,
    [AudioSlot.BASS]: false,
    [AudioSlot.MELODY]: false,
    [AudioSlot.SFX]: false,
  });

  // Initialize audio engine on mount
  useEffect(() => {
    if (!audioEngine.isInitialized) {
      audioEngine.initialize();
    }
  }, [audioEngine]);

  // Sync play state with audio engine
  useEffect(() => {
    onPlayStateChange(audioEngine.isPlaying);
  }, [audioEngine.isPlaying, onPlayStateChange]);

  // Sync current bar with audio engine
  useEffect(() => {
    onBarChange(audioEngine.currentBar);
  }, [audioEngine.currentBar, onBarChange]);

  const generateTrack = useCallback(async (slot: AudioSlot, prompt: string) => {
    setGenerating(prev => ({ ...prev, [slot]: true }));

    try {
      // Call real backend API to generate music
      const response = await musicAPI.generateTrack({
        prompt,
        bpm: 120,
        bars: 8,
        style: getStyleForSlot(slot),
      });

      console.log(`🎵 Generated track for ${slot}:`, response);

      // Store track info
      const track: LoadedTrack = {
        trackId: response.trackId,
        streamUrl: response.streamUrl,
        meta: response.meta,
        prompt,
      };

      setLoadedTracks(prev => ({ ...prev, [slot]: track }));

      // Load the audio into the engine
      await loadTrackIntoEngine(slot, track);

    } catch (error) {
      console.error(`Failed to generate ${slot} track:`, error);
      alert(`Failed to generate ${slot} track: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setGenerating(prev => ({ ...prev, [slot]: false }));
    }
  }, [audioEngine]);

  const loadTrackIntoEngine = useCallback(async (slot: AudioSlot, track: LoadedTrack) => {
    if (!audioEngine.audioEngine) return;

    setLoadingAudio(prev => ({ ...prev, [slot]: true }));

    try {
      // Create AudioTrack object for the engine
      const audioTrack = {
        id: track.trackId,
        slot,
        url: track.streamUrl,
        duration: track.meta.duration / 1000, // Convert to seconds
        bpm: track.meta.bpm,
        bars: track.meta.bars,
        volume: 1.0,
        muted: false,
        key: track.meta.key,
        metadata: {
          prompt: track.prompt,
          title: `Generated ${slot} track`,
          generatedAt: Date.now(),
        },
      };

      await audioEngine.loadTrack(slot, audioTrack);
      console.log(`🔊 Loaded track into ${slot} slot`);

    } catch (error) {
      console.error(`Failed to load ${slot} track into engine:`, error);
      alert(`Failed to load ${slot} track: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoadingAudio(prev => ({ ...prev, [slot]: false }));
    }
  }, [audioEngine]);

  const generateSFX = useCallback(async (prompt: string) => {
    setGenerating(prev => ({ ...prev, [AudioSlot.SFX]: true }));

    try {
      // Call real backend API to generate SFX
      const response = await musicAPI.generateSFX({
        prompt,
        duration: 4000, // 4 seconds
      });

      console.log('🎛️ Generated SFX:', response);

      // Convert SFX response to track format
      const track: LoadedTrack = {
        trackId: response.sfxId,
        streamUrl: response.streamUrl,
        meta: {
          duration: response.meta.duration,
          bpm: 120, // Default BPM for SFX
          bars: 2, // Assume 2 bars for SFX
        },
        prompt,
      };

      setLoadedTracks(prev => ({ ...prev, [AudioSlot.SFX]: track }));
      await loadTrackIntoEngine(AudioSlot.SFX, track);

    } catch (error) {
      console.error('Failed to generate SFX:', error);
      alert(`Failed to generate SFX: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setGenerating(prev => ({ ...prev, [AudioSlot.SFX]: false }));
    }
  }, [loadTrackIntoEngine]);

  const getStyleForSlot = (slot: AudioSlot): string => {
    switch (slot) {
      case AudioSlot.DRUMS: return 'electronic-drums';
      case AudioSlot.BASS: return 'electronic-bass';
      case AudioSlot.MELODY: return 'electronic-melody';
      case AudioSlot.SFX: return 'electronic-sfx';
      default: return 'electronic';
    }
  };

  const getSlotDisplayName = (slot: AudioSlot): string => {
    switch (slot) {
      case AudioSlot.DRUMS: return 'Drums';
      case AudioSlot.BASS: return 'Bass';
      case AudioSlot.MELODY: return 'Melody';
      case AudioSlot.SFX: return 'SFX';
      default: return slot;
    }
  };

  const getSlotColor = (slot: AudioSlot): string => {
    switch (slot) {
      case AudioSlot.DRUMS: return '#ef4444';
      case AudioSlot.BASS: return '#3b82f6';
      case AudioSlot.MELODY: return '#10b981';
      case AudioSlot.SFX: return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const getQuickPrompts = (slot: AudioSlot): string[] => {
    switch (slot) {
      case AudioSlot.DRUMS:
        return [
          'energetic electronic drums with punchy kick',
          'deep house drums with rolling hi-hats',
          'minimal techno drums with crisp snare',
          'trap-style drums with heavy 808s'
        ];
      case AudioSlot.BASS:
        return [
          'deep rolling bassline in C minor',
          'punchy saw bass with filter sweeps',
          'wobble bass with distortion',
          'smooth sub bass foundation'
        ];
      case AudioSlot.MELODY:
        return [
          'uplifting trance melody with arpeggios',
          'dark atmospheric pad sounds',
          'bright pluck melody in major key',
          'ethereal ambient textures'
        ];
      case AudioSlot.SFX:
        return [
          'rising tension sweep',
          'explosive impact sound',
          'reversed cymbal crash',
          'vinyl scratch effect'
        ];
      default:
        return [];
    }
  };

  const renderSlot = (slot: AudioSlot) => {
    const track = loadedTracks[slot];
    const isGenerating = generating[slot];
    const isLoading = loadingAudio[slot];
    const slotsState = audioEngine.getSlotsState();
    const slotState = slotsState.get(slot);
    const quickPrompts = getQuickPrompts(slot);

    return (
      <div
        key={slot}
        className="bg-white rounded-lg p-6 border-2 border-gray-200 hover:border-gray-300 transition-colors"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: getSlotColor(slot) }}
            />
            <h3 className="text-lg font-semibold text-gray-900">
              {getSlotDisplayName(slot)}
            </h3>
          </div>

          {slotState && (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => audioEngine.setSlotMute(slot, !slotState.muted)}
                className={`p-2 rounded-lg transition-colors ${
                  slotState.muted
                    ? 'bg-red-100 text-red-600'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  {slotState.muted ? (
                    <path d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.617.817L4.216 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.216l4.167-3.817a1 1 0 011 .893zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z" />
                  ) : (
                    <path d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.617.817L4.216 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.216l4.167-3.817a1 1 0 011 .893zM11.293 7.293a1 1 0 011.414 0l2 2a1 1 0 01-1.414 1.414L12 9.414l-1.293 1.293a1 1 0 01-1.414-1.414l2-2z" />
                  )}
                </svg>
              </button>

              {slotState.hasTrack && (
                <div className="text-sm text-green-600 font-medium">
                  Loaded
                </div>
              )}
            </div>
          )}
        </div>

        {track ? (
          <div className="space-y-3">
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <div className="text-sm font-medium text-green-800 mb-1">
                Generated Track
              </div>
              <div className="text-xs text-green-600 mb-2">
                "{track.prompt}"
              </div>
              <div className="flex justify-between text-xs text-green-600">
                <span>BPM: {track.meta.bpm}</span>
                <span>Bars: {track.meta.bars}</span>
                <span>Duration: {(track.meta.duration / 1000).toFixed(1)}s</span>
              </div>
            </div>

            {slotState && (
              <div className="flex items-center space-x-3">
                <span className="text-sm text-gray-600">Volume</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={slotState.volume * 100}
                  onChange={(e) => audioEngine.setSlotVolume(slot, parseInt(e.target.value) / 100)}
                  className="flex-1"
                />
                <span className="text-sm text-gray-600 w-12">
                  {Math.round(slotState.volume * 100)}%
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {isGenerating ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
                <div className="text-sm text-gray-600">Generating {getSlotDisplayName(slot).toLowerCase()}...</div>
              </div>
            ) : isLoading ? (
              <div className="text-center py-8">
                <div className="animate-pulse text-sm text-gray-600">Loading audio...</div>
              </div>
            ) : (
              <>
                <div className="text-sm text-gray-600 mb-3">
                  Quick prompts for {getSlotDisplayName(slot).toLowerCase()}:
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {quickPrompts.map((prompt, index) => (
                    <button
                      key={index}
                      onClick={() => generateTrack(slot, prompt)}
                      className="text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-sm transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderMasterControls = () => {
    const canPlay = Object.values(loadedTracks).some(track => track !== null);

    return (
      <div className="bg-white rounded-lg p-6 border-2 border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Master Controls</h3>

        <div className="flex items-center justify-center space-x-4 mb-6">
          <button
            onClick={audioEngine.togglePlayback}
            disabled={!canPlay || !audioEngine.isInitialized}
            className={`
              flex items-center justify-center w-16 h-16 rounded-full transition-colors
              ${
                !canPlay || !audioEngine.isInitialized
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : audioEngine.isPlaying
                  ? 'bg-orange-600 hover:bg-orange-700 text-white'
                  : 'bg-green-600 hover:bg-green-700 text-white'
              }
            `}
          >
            {audioEngine.isPlaying ? (
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                <path d="M6 4h2v12H6V4zm6 0h2v12h-2V4z" />
              </svg>
            ) : (
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                <path d="M6.5 4.5l8.5 5.5-8.5 5.5V4.5z" />
              </svg>
            )}
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Master Volume</span>
            <span className="text-sm text-gray-500">
              {Math.round(audioEngine.masterVolume * 100)}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={audioEngine.masterVolume * 100}
            onChange={(e) => audioEngine.setMasterVolume(parseInt(e.target.value) / 100)}
            className="w-full"
          />

          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Bar: {audioEngine.currentBar + 1}</span>
            <span>BPM: {audioEngine.bpm}</span>
          </div>

          {audioEngine.error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <div className="text-sm text-red-800">
                Error: {audioEngine.error}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Music Creation Studio</h2>
        {!audioEngine.isInitialized && (
          <button
            onClick={audioEngine.initialize}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Initialize Audio
          </button>
        )}
      </div>

      {renderMasterControls()}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Object.values(AudioSlot).map(renderSlot)}
      </div>
    </div>
  );
}