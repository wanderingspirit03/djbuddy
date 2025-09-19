'use client';

import React from 'react';
import { PlayButton } from './PlayButton';
import { VolumeControl } from './VolumeControl';

interface MasterControlsProps {
  isPlaying: boolean;
  masterVolume: number;
  onPlayToggle: () => void;
  onMasterVolumeChange: (volume: number) => void;
  className?: string;
}

export const MasterControls: React.FC<MasterControlsProps> = ({
  isPlaying,
  masterVolume,
  onPlayToggle,
  onMasterVolumeChange,
  className = '',
}) => {
  return (
    <div className={`master-controls bg-gray-800 rounded-lg p-4 ${className}`}>
      <div className="flex items-center justify-between">
        {/* Left side - Play controls */}
        <div className="play-controls flex items-center space-x-4">
          <PlayButton
            isPlaying={isPlaying}
            onToggle={onPlayToggle}
            size="lg"
            variant="primary"
          />

          <div className="control-info">
            <div className="text-white font-medium mb-1">Master</div>
            <div className="text-sm text-gray-400">
              {isPlaying ? 'Playing' : 'Stopped'}
            </div>
          </div>
        </div>

        {/* Center - Status indicators */}
        <div className="status-indicators flex items-center space-x-6">
          <div className="tempo-display text-center">
            <div className="text-sm text-gray-400">BPM</div>
            <div className="text-xl font-bold text-white">120</div>
          </div>

          <div className="sync-status text-center">
            <div className="text-sm text-gray-400">Sync</div>
            <div className="text-sm text-green-400 font-medium">Auto</div>
          </div>

          <div className="crossfade-status text-center">
            <div className="text-sm text-gray-400">Crossfade</div>
            <div className="text-sm text-blue-400 font-medium">60ms</div>
          </div>
        </div>

        {/* Right side - Master volume */}
        <div className="master-volume flex items-center space-x-4">
          <div className="volume-info text-right">
            <div className="text-white font-medium mb-1">Master Volume</div>
            <div className="text-sm text-gray-400">
              {Math.round(masterVolume * 100)}%
            </div>
          </div>

          <VolumeControl
            value={masterVolume}
            onChange={onMasterVolumeChange}
            orientation="vertical"
            size="lg"
          />
        </div>
      </div>

      {/* Bottom controls */}
      <div className="bottom-controls mt-4 pt-4 border-t border-gray-700">
        <div className="flex items-center justify-between">
          {/* Transport controls */}
          <div className="transport-controls flex items-center space-x-2">
            <button className="transport-btn px-3 py-1 bg-gray-700 text-gray-300 rounded text-sm hover:bg-gray-600 transition-colors">
              ⏪ Prev
            </button>
            <button className="transport-btn px-3 py-1 bg-gray-700 text-gray-300 rounded text-sm hover:bg-gray-600 transition-colors">
              ⏸ Reset
            </button>
            <button className="transport-btn px-3 py-1 bg-gray-700 text-gray-300 rounded text-sm hover:bg-gray-600 transition-colors">
              ⏩ Next
            </button>
          </div>

          {/* Recording indicator */}
          <div className="recording-status flex items-center space-x-2">
            <div className="w-3 h-3 bg-gray-600 rounded-full"></div>
            <span className="text-sm text-gray-400">Ready to Record</span>
          </div>

          {/* Quick actions */}
          <div className="quick-actions flex items-center space-x-2">
            <button className="action-btn px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors">
              🎵 Generate
            </button>
            <button className="action-btn px-3 py-1 bg-purple-600 text-white rounded text-sm hover:bg-purple-700 transition-colors">
              💾 Save
            </button>
            <button className="action-btn px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 transition-colors">
              📤 Export
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};