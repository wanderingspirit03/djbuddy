'use client';

import React from 'react';
import { AudioSlot } from '@djbuddy/shared';
import { MixerSlot } from './MixerSlot';
import { MasterControls } from './MasterControls';
import { BarProgressIndicator } from './BarProgressIndicator';
import { useAudioEngine } from '../../hooks/useAudioEngine';

interface MixerPanelProps {
  className?: string;
}

const SLOTS: AudioSlot[] = [AudioSlot.DRUMS, AudioSlot.BASS, AudioSlot.MELODY, AudioSlot.SFX];

export const MixerPanel: React.FC<MixerPanelProps> = ({ className = '' }) => {
  const {
    audioEngine,
    isPlaying,
    currentBar,
    bpm,
    masterVolume,
    getSlotsState,
    togglePlayback,
    setMasterVolume,
    setSlotVolume,
    setSlotMute,
    loadTrack,
  } = useAudioEngine();

  const slotsState = getSlotsState();

  return (
    <div className={`mixer-panel bg-gray-900 rounded-lg p-6 ${className}`}>
      {/* Header with bar progress */}
      <div className="mixer-header mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">DJ Buddy Mixer</h2>
          <div className="text-sm text-gray-400">
            {bpm} BPM | Bar {currentBar + 1}
          </div>
        </div>

        <BarProgressIndicator
          currentBar={currentBar}
          bpm={bpm}
          isPlaying={isPlaying}
          className="mb-4"
        />
      </div>

      {/* Mixer Slots */}
      <div className="mixer-slots grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {SLOTS.map((slot) => {
          const slotState = slotsState.get(slot);
          return (
            <MixerSlot
              key={slot}
              slot={slot}
              track={slotState?.track || null}
              volume={slotState?.volume || 1}
              isMuted={slotState?.isMuted || false}
              isPlaying={slotState?.isPlaying || false}
              levelMeter={slotState?.levelMeterData || { peak: 0, rms: 0 }}
              onVolumeChange={(volume) => setSlotVolume(slot, volume)}
              onMuteToggle={(muted) => setSlotMute(slot, muted)}
              onTrackLoad={(track) => loadTrack(slot, track)}
              className="mixer-slot"
            />
          );
        })}
      </div>

      {/* Master Controls */}
      <MasterControls
        isPlaying={isPlaying}
        masterVolume={masterVolume}
        onPlayToggle={togglePlayback}
        onMasterVolumeChange={setMasterVolume}
        className="master-controls"
      />

      {/* Status Bar */}
      <div className="status-bar mt-4 flex items-center justify-between text-sm text-gray-400">
        <div className="flex items-center space-x-4">
          <div className={`status-indicator ${audioEngine?.initialized ? 'text-green-400' : 'text-red-400'}`}>
            {audioEngine?.initialized ? '● Engine Ready' : '● Initializing...'}
          </div>
          {isPlaying && (
            <div className="text-blue-400 animate-pulse">
              ● Playing
            </div>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <span>Crossfade: Auto</span>
          <span>Sync: 4/8 Bar</span>
        </div>
      </div>
    </div>
  );
};