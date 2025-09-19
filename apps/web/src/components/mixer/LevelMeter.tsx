'use client';

import React, { useEffect, useState } from 'react';

interface LevelMeterProps {
  peak: number; // 0-1
  rms: number; // 0-1
  orientation: 'horizontal' | 'vertical';
  width?: number;
  height?: number;
  className?: string;
  showLabels?: boolean;
  peakHoldTime?: number; // ms
}

export const LevelMeter: React.FC<LevelMeterProps> = ({
  peak,
  rms,
  orientation = 'vertical',
  width = 20,
  height = 100,
  className = '',
  showLabels = false,
  peakHoldTime = 1000,
}) => {
  const [peakHold, setPeakHold] = useState(0);
  const [peakHoldTimeout, setPeakHoldTimeout] = useState<NodeJS.Timeout | null>(null);

  // Update peak hold
  useEffect(() => {
    if (peak > peakHold) {
      setPeakHold(peak);

      // Clear existing timeout
      if (peakHoldTimeout) {
        clearTimeout(peakHoldTimeout);
      }

      // Set new timeout to decay peak hold
      const timeout = setTimeout(() => {
        setPeakHold(0);
      }, peakHoldTime);

      setPeakHoldTimeout(timeout);
    }

    return () => {
      if (peakHoldTimeout) {
        clearTimeout(peakHoldTimeout);
      }
    };
  }, [peak, peakHold, peakHoldTime]);

  const getSegmentColor = (level: number): string => {
    if (level < 0.6) return 'bg-green-500';
    if (level < 0.8) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getPeakHoldColor = (level: number): string => {
    if (level < 0.6) return 'bg-green-300';
    if (level < 0.8) return 'bg-yellow-300';
    return 'bg-red-300';
  };

  const renderVerticalMeter = () => {
    const segments = 20;
    const segmentHeight = height / segments;
    const rmsHeight = rms * height;
    const peakHeight = peak * height;
    const peakHoldHeight = peakHold * height;

    return (
      <div
        className={`level-meter-vertical relative bg-gray-800 rounded ${className}`}
        style={{ width, height }}
      >
        {/* Background segments */}
        <div className="absolute inset-0 flex flex-col-reverse">
          {Array.from({ length: segments }, (_, index) => {
            const segmentLevel = (index + 1) / segments;
            const isActive = segmentLevel <= rms;
            const isPeak = segmentLevel <= peak && segmentLevel > rms;

            return (
              <div
                key={index}
                className={`
                  border-b border-gray-700 transition-all duration-75
                  ${isActive ? getSegmentColor(segmentLevel) : 'bg-gray-800'}
                  ${isPeak ? 'bg-blue-400' : ''}
                `}
                style={{ height: segmentHeight - 1 }}
              />
            );
          })}
        </div>

        {/* Peak hold indicator */}
        {peakHold > 0 && (
          <div
            className={`absolute w-full h-0.5 ${getPeakHoldColor(peakHold)} transition-all duration-100`}
            style={{ bottom: peakHoldHeight }}
          />
        )}

        {/* Scale markers */}
        {showLabels && (
          <div className="absolute right-full mr-1 h-full flex flex-col justify-between text-xs text-gray-400">
            <span>0</span>
            <span>-6</span>
            <span>-12</span>
            <span>-18</span>
            <span>-∞</span>
          </div>
        )}
      </div>
    );
  };

  const renderHorizontalMeter = () => {
    const segments = 30;
    const segmentWidth = width / segments;

    return (
      <div
        className={`level-meter-horizontal relative bg-gray-800 rounded ${className}`}
        style={{ width, height }}
      >
        {/* Background segments */}
        <div className="absolute inset-0 flex">
          {Array.from({ length: segments }, (_, index) => {
            const segmentLevel = (index + 1) / segments;
            const isActive = segmentLevel <= rms;
            const isPeak = segmentLevel <= peak && segmentLevel > rms;

            return (
              <div
                key={index}
                className={`
                  border-r border-gray-700 transition-all duration-75
                  ${isActive ? getSegmentColor(segmentLevel) : 'bg-gray-800'}
                  ${isPeak ? 'bg-blue-400' : ''}
                `}
                style={{ width: segmentWidth - 1 }}
              />
            );
          })}
        </div>

        {/* Peak hold indicator */}
        {peakHold > 0 && (
          <div
            className={`absolute h-full w-0.5 ${getPeakHoldColor(peakHold)} transition-all duration-100`}
            style={{ left: peakHold * width }}
          />
        )}
      </div>
    );
  };

  return (
    <div className="level-meter-container">
      {orientation === 'vertical' ? renderVerticalMeter() : renderHorizontalMeter()}

      {/* Digital readout */}
      <div className="digital-readout mt-2 text-xs text-center text-gray-400">
        <div>RMS: {(rms * 100).toFixed(0)}%</div>
        <div>PK: {(peak * 100).toFixed(0)}%</div>
      </div>
    </div>
  );
};