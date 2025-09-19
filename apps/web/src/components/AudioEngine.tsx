import { useState, useEffect, useRef, useCallback } from 'react';
import {
  SpeechQueueItem,
  AudioSlot,
  calculateBarDuration,
} from '@djbuddy/shared';
import {
  formatTime,
  formatBpm,
  getSlotDisplayName,
  getSlotColor,
  calculateBarPosition,
} from '@/lib/ui-utils';

interface AudioEngineProps {
  currentBar: number;
  isPlaying: boolean;
  onBarChange: (bar: number) => void;
  onPlayStateChange: (playing: boolean) => void;
  speechQueue: SpeechQueueItem[];
}

export function AudioEngine({
  currentBar,
  isPlaying,
  onBarChange,
  onPlayStateChange,
  speechQueue,
}: AudioEngineProps) {
  const [bpm, setBpm] = useState(120);
  const [totalBars, setTotalBars] = useState(8);
  const [startTime, setStartTime] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);

  // Audio slots state
  const [slots, setSlots] = useState<Record<AudioSlot, { active: boolean; volume: number; muted: boolean }>>({
    [AudioSlot.DRUMS]: { active: false, volume: 0.8, muted: false },
    [AudioSlot.BASS]: { active: false, volume: 0.7, muted: false },
    [AudioSlot.MELODY]: { active: false, volume: 0.6, muted: false },
    [AudioSlot.SFX]: { active: false, volume: 0.5, muted: false },
  });

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const barDuration = calculateBarDuration(1, bpm);

  // Update current bar based on elapsed time
  useEffect(() => {
    if (isPlaying) {
      const now = Date.now();
      const elapsed = now - startTime;
      const newBar = calculateBarPosition(now, bpm, startTime);

      setElapsedTime(elapsed);

      if (newBar !== currentBar) {
        onBarChange(newBar);
      }
    }
  }, [isPlaying, startTime, bpm, currentBar, onBarChange]);

  // Setup interval for real-time updates
  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        const now = Date.now();
        const elapsed = now - startTime;
        setElapsedTime(elapsed);
      }, 100); // Update every 100ms for smooth progress
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, startTime]);

  const handlePlay = useCallback(() => {
    if (!isPlaying) {
      setStartTime(Date.now() - elapsedTime);
      onPlayStateChange(true);
    } else {
      onPlayStateChange(false);
    }
  }, [isPlaying, elapsedTime, onPlayStateChange]);

  const handleStop = useCallback(() => {
    setElapsedTime(0);
    setStartTime(0);
    onBarChange(0);
    onPlayStateChange(false);
  }, [onBarChange, onPlayStateChange]);

  const handleSlotToggle = useCallback((slot: AudioSlot) => {
    setSlots(prev => ({
      ...prev,
      [slot]: {
        ...prev[slot],
        active: !prev[slot].active,
      },
    }));
  }, []);

  const handleSlotMute = useCallback((slot: AudioSlot) => {
    setSlots(prev => ({
      ...prev,
      [slot]: {
        ...prev[slot],
        muted: !prev[slot].muted,
      },
    }));
  }, []);

  const handleVolumeChange = useCallback((slot: AudioSlot, volume: number) => {
    setSlots(prev => ({
      ...prev,
      [slot]: {
        ...prev[slot],
        volume: volume / 100,
      },
    }));
  }, []);

  const getBarProgress = () => {
    if (!isPlaying) return 0;
    const positionInBar = (elapsedTime % barDuration) / barDuration;
    return positionInBar;
  };

  const getQueuedSpeechForBar = (bar: number) => {
    return speechQueue.filter(item => item.scheduledBar === bar);
  };

  const renderBarIndicator = () => {
    const progress = getBarProgress();
    const upcomingSpeech = getQueuedSpeechForBar(currentBar + 1);

    return (
      <div className="bg-white rounded-lg p-4 mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Bar Position</span>
          <span className="text-sm text-gray-500">{formatBpm(bpm)}</span>
        </div>

        <div className="flex items-center space-x-4 mb-3">
          <div className="text-2xl font-bold text-blue-600">
            {currentBar + 1}
          </div>
          <div className="flex-1">
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-blue-600 h-3 rounded-full transition-all duration-100"
                style={{ width: `${progress * 100}%` }}
              ></div>
            </div>
          </div>
          <div className="text-sm text-gray-500">
            / {totalBars}
          </div>
        </div>

        {upcomingSpeech.length > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded p-2">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
              <span className="text-xs text-yellow-700 font-medium">
                Speech queued for next bar
              </span>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderControls = () => {
    return (
      <div className="bg-white rounded-lg p-4 mb-4">
        <div className="flex items-center justify-center space-x-4">
          <button
            onClick={handlePlay}
            className={`
              flex items-center justify-center w-12 h-12 rounded-full transition-colors
              ${
                isPlaying
                  ? 'bg-orange-600 hover:bg-orange-700 text-white'
                  : 'bg-green-600 hover:bg-green-700 text-white'
              }
            `}
          >
            {isPlaying ? (
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 002 0V8a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                  clipRule="evenodd"
                />
              </svg>
            )}
          </button>

          <button
            onClick={handleStop}
            className="flex items-center justify-center w-12 h-12 rounded-full bg-red-600 hover:bg-red-700 text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>

        <div className="mt-4 text-center">
          <div className="text-sm text-gray-600">
            {formatTime(elapsedTime)} / {formatTime(totalBars * barDuration)}
          </div>
        </div>
      </div>
    );
  };

  const renderAudioSlots = () => {
    return (
      <div className="space-y-3">
        {Object.values(AudioSlot).map((slot) => {
          const slotState = slots[slot];
          const slotColor = getSlotColor(slot);

          return (
            <div
              key={slot}
              className={`
                bg-white rounded-lg p-4 border-2 transition-colors
                ${slotState.active ? 'border-blue-300 bg-blue-50' : 'border-gray-200'}
              `}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: slotColor }}
                  ></div>
                  <span className="font-medium text-gray-900">
                    {getSlotDisplayName(slot)}
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleSlotMute(slot)}
                    className={`
                      p-1 rounded transition-colors
                      ${
                        slotState.muted
                          ? 'bg-red-100 text-red-600'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }
                    `}
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      {slotState.muted ? (
                        <path
                          fillRule="evenodd"
                          d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.617.817L4.216 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.216l4.167-3.817a1 1 0 011 .893zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        />
                      ) : (
                        <path
                          fillRule="evenodd"
                          d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.617.817L4.216 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.216l4.167-3.817a1 1 0 011 .893zM11 9.292a1 1 0 011.414 0l.293.293.293-.293a1 1 0 111.414 1.414L13.414 11l.293.293a1 1 0 01-1.414 1.414L12 12.414l-.293.293a1 1 0 01-1.414-1.414L10.586 11l-.293-.293A1 1 0 0111 9.292z"
                          clipRule="evenodd"
                        />
                      )}
                    </svg>
                  </button>

                  <button
                    onClick={() => handleSlotToggle(slot)}
                    className={`
                      px-3 py-1 rounded text-sm font-medium transition-colors
                      ${
                        slotState.active
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }
                    `}
                  >
                    {slotState.active ? 'Active' : 'Empty'}
                  </button>
                </div>
              </div>

              {slotState.active && (
                <div className="flex items-center space-x-3">
                  <span className="text-xs text-gray-600">Volume</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={slotState.volume * 100}
                    onChange={(e) => handleVolumeChange(slot, parseInt(e.target.value))}
                    className="flex-1"
                  />
                  <span className="text-xs text-gray-600 w-8">
                    {Math.round(slotState.volume * 100)}%
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">Audio Engine</h3>

      {renderBarIndicator()}
      {renderControls()}

      <div className="bg-white rounded-lg p-4">
        <h4 className="font-medium text-gray-900 mb-4">Audio Tracks</h4>
        {renderAudioSlots()}
      </div>

      {speechQueue.length > 0 && (
        <div className="bg-white rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-3">Speech Queue</h4>
          <div className="space-y-2">
            {speechQueue.map((item) => (
              <div
                key={item.id}
                className="p-2 bg-gray-50 rounded border-l-4 border-blue-400"
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="text-sm font-medium text-gray-700">
                    Bar {item.scheduledBar}
                  </span>
                  <span className={`
                    text-xs px-2 py-1 rounded
                    ${item.priority === 'high' ? 'bg-red-100 text-red-700' :
                      item.priority === 'normal' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'}
                  `}>
                    {item.priority}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}