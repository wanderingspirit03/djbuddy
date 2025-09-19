'use client';

import React, { useState } from 'react';
import { AudioSlot, AudioTrack } from '@djbuddy/shared';
import { VolumeControl } from './VolumeControl';
import { LevelMeter } from './LevelMeter';
import { MuteButton } from './MuteButton';
import { PlayButton } from './PlayButton';

interface MixerSlotProps {
  slot: AudioSlot;
  track: AudioTrack | null;
  volume: number;
  isMuted: boolean;
  isPlaying: boolean;
  levelMeter: {
    peak: number;
    rms: number;
  };
  onVolumeChange: (volume: number) => void;
  onMuteToggle: (muted: boolean) => void;
  onTrackLoad: (track: AudioTrack) => void;
  className?: string;
}

const SLOT_COLORS = {
  drums: 'border-red-500 bg-red-500/10',
  bass: 'border-blue-500 bg-blue-500/10',
  melody: 'border-green-500 bg-green-500/10',
  sfx: 'border-yellow-500 bg-yellow-500/10',
};

const SLOT_NAMES = {
  drums: 'Drums',
  bass: 'Bass',
  melody: 'Melody',
  sfx: 'SFX',
};

export const MixerSlot: React.FC<MixerSlotProps> = ({
  slot,
  track,
  volume,
  isMuted,
  isPlaying,
  levelMeter,
  onVolumeChange,
  onMuteToggle,
  onTrackLoad,
  className = '',
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    try {
      // Create a mock track for demo purposes
      // In a real app, this would upload to a server or use File API
      const mockTrack: AudioTrack = {
        id: `${slot}_${Date.now()}`,
        slot,
        url: URL.createObjectURL(file),
        duration: 0, // Would be calculated
        bpm: 120,
        bars: 8,
        volume: 1.0,
        muted: false,
        metadata: {
          title: file.name,
          prompt: `Uploaded ${slot} track`,
          generatedAt: Date.now(),
        },
      };

      onTrackLoad(mockTrack);
    } catch (error) {
      console.error('Failed to load track:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`mixer-slot border-2 rounded-lg p-4 ${SLOT_COLORS[slot]} ${className}`}>
      {/* Slot Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-white">{SLOT_NAMES[slot]}</h3>
        <div className="flex items-center space-x-2">
          <MuteButton
            isMuted={isMuted}
            onToggle={onMuteToggle}
            size="sm"
          />
          <PlayButton
            isPlaying={isPlaying}
            disabled={!track}
            size="sm"
          />
        </div>
      </div>

      {/* Track Info */}
      <div className="track-info mb-4 min-h-[60px]">
        {track ? (
          <div className="text-sm">
            <div className="text-white font-medium truncate mb-1">
              Track Loaded
            </div>
            <div className="text-gray-400 text-xs">
              {track.bpm} BPM • {track.bars} bars
            </div>
            <div className="text-gray-400 text-xs">
              Key: {track.key || 'C'}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <label className="cursor-pointer">
              <input
                type="file"
                accept="audio/*"
                onChange={handleFileUpload}
                className="hidden"
                disabled={isLoading}
              />
              <div className="text-gray-400 text-xs text-center hover:text-white transition-colors">
                {isLoading ? 'Loading...' : 'Click to load track'}
              </div>
            </label>
          </div>
        )}
      </div>

      {/* Level Meter */}
      <div className="level-meter mb-4">
        <LevelMeter
          peak={levelMeter.peak}
          rms={levelMeter.rms}
          orientation="vertical"
          height={80}
          className="mx-auto"
        />
      </div>

      {/* Volume Control */}
      <div className="volume-control">
        <VolumeControl
          value={volume}
          onChange={onVolumeChange}
          disabled={isMuted}
          orientation="vertical"
          className="mx-auto"
        />
        <div className="text-xs text-gray-400 text-center mt-2">
          {Math.round(volume * 100)}%
        </div>
      </div>

      {/* Status Indicators */}
      <div className="status-indicators mt-3 flex justify-center space-x-1">
        {isPlaying && (
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
        )}
        {isMuted && (
          <div className="w-2 h-2 bg-red-400 rounded-full" />
        )}
        {track && (
          <div className="w-2 h-2 bg-blue-400 rounded-full" />
        )}
      </div>
    </div>
  );
};