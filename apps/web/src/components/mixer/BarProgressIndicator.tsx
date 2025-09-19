'use client';

import React, { useEffect, useState } from 'react';

interface BarProgressIndicatorProps {
  currentBar: number;
  bpm: number;
  isPlaying: boolean;
  totalBars?: number;
  className?: string;
}

export const BarProgressIndicator: React.FC<BarProgressIndicatorProps> = ({
  currentBar,
  bpm,
  isPlaying,
  totalBars = 8,
  className = '',
}) => {
  const [beatPosition, setBeatPosition] = useState(0);
  const [barProgress, setBarProgress] = useState(0);

  useEffect(() => {
    if (!isPlaying) {
      setBeatPosition(0);
      setBarProgress(0);
      return;
    }

    const beatDuration = (60 / bpm) * 1000; // ms per beat
    const barDuration = beatDuration * 4; // 4 beats per bar

    const interval = setInterval(() => {
      const now = Date.now();
      const barStartTime = now - (now % barDuration);
      const beatStartTime = now - (now % beatDuration);

      const progressInBar = (now - barStartTime) / barDuration;
      const beat = Math.floor((now - barStartTime) / beatDuration);

      setBarProgress(progressInBar);
      setBeatPosition(beat);
    }, 50); // Update every 50ms for smooth animation

    return () => clearInterval(interval);
  }, [bpm, isPlaying]);

  const getBarStatus = (barIndex: number): 'past' | 'current' | 'future' => {
    if (barIndex < currentBar) return 'past';
    if (barIndex === currentBar) return 'current';
    return 'future';
  };

  const isSyncBoundary = (barIndex: number): boolean => {
    return (barIndex + 1) % 4 === 0 || (barIndex + 1) % 8 === 0;
  };

  return (
    <div className={`bar-progress-indicator ${className}`}>
      {/* Current Bar Info */}
      <div className="flex items-center justify-between mb-3">
        <div className="text-white font-medium">
          Bar {currentBar + 1} of {totalBars}
        </div>
        <div className="text-gray-400 text-sm">
          Beat {beatPosition + 1}/4
        </div>
      </div>

      {/* Bar Grid */}
      <div className="bar-grid grid grid-cols-8 gap-2 mb-4">
        {Array.from({ length: totalBars }, (_, index) => {
          const status = getBarStatus(index);
          const isBoundary = isSyncBoundary(index);

          return (
            <div
              key={index}
              className={`
                bar-indicator h-8 rounded flex items-center justify-center text-xs font-medium
                ${status === 'past' ? 'bg-gray-600 text-gray-300' : ''}
                ${status === 'current' ? 'bg-blue-500 text-white' : ''}
                ${status === 'future' ? 'bg-gray-800 text-gray-400' : ''}
                ${isBoundary ? 'ring-2 ring-yellow-400' : ''}
                transition-all duration-200
              `}
            >
              {index + 1}
            </div>
          );
        })}
      </div>

      {/* Current Bar Detail */}
      <div className="current-bar-detail bg-gray-800 rounded-lg p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">Current Bar Progress</span>
          <span className="text-sm text-white">
            {Math.round(barProgress * 100)}%
          </span>
        </div>

        {/* Progress Bar */}
        <div className="progress-bar bg-gray-700 rounded-full h-2 mb-3">
          <div
            className="bg-blue-500 h-full rounded-full transition-all duration-100 ease-linear"
            style={{ width: `${barProgress * 100}%` }}
          />
        </div>

        {/* Beat Indicators */}
        <div className="beat-indicators grid grid-cols-4 gap-1">
          {Array.from({ length: 4 }, (_, beatIndex) => (
            <div
              key={beatIndex}
              className={`
                beat-indicator h-6 rounded flex items-center justify-center text-xs
                ${beatIndex === beatPosition ? 'bg-green-500 text-white' : 'bg-gray-700 text-gray-400'}
                ${beatIndex < beatPosition ? 'bg-green-600' : ''}
                transition-all duration-100
              `}
            >
              {beatIndex + 1}
            </div>
          ))}
        </div>

        {/* Sync Indicators */}
        <div className="sync-indicators mt-3 flex items-center justify-center space-x-4 text-xs">
          {isSyncBoundary(currentBar) && (
            <div className="sync-warning text-yellow-400 animate-pulse">
              ⚡ Sync Boundary
            </div>
          )}
          {(currentBar + 1) % 8 === 0 && (
            <div className="eight-bar-marker text-orange-400 font-medium">
              🎵 8-Bar Mark
            </div>
          )}
        </div>
      </div>

      {/* Metronome Visual */}
      {isPlaying && (
        <div className="metronome-visual mt-3 flex justify-center">
          <div
            className={`
              w-4 h-4 rounded-full transition-all duration-100
              ${beatPosition % 2 === 0 ? 'bg-green-400 scale-125' : 'bg-gray-600 scale-100'}
            `}
          />
        </div>
      )}
    </div>
  );
};