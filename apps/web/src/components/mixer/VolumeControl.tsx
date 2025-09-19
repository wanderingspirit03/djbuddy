'use client';

import React, { useState, useCallback } from 'react';

interface VolumeControlProps {
  value: number; // 0-1
  onChange: (value: number) => void;
  disabled?: boolean;
  orientation?: 'horizontal' | 'vertical';
  min?: number;
  max?: number;
  step?: number;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const VolumeControl: React.FC<VolumeControlProps> = ({
  value,
  onChange,
  disabled = false,
  orientation = 'vertical',
  min = 0,
  max = 1,
  step = 0.01,
  className = '',
  size = 'md',
}) => {
  const [isDragging, setIsDragging] = useState(false);

  const sizeClasses = {
    sm: 'w-4 h-16',
    md: 'w-6 h-20',
    lg: 'w-8 h-24',
  };

  const getSizeClass = () => {
    if (orientation === 'horizontal') {
      return size === 'sm' ? 'w-16 h-4' : size === 'md' ? 'w-20 h-6' : 'w-24 h-8';
    }
    return sizeClasses[size];
  };

  const handleMouseDown = useCallback((event: React.MouseEvent) => {
    if (disabled) return;
    setIsDragging(true);
    handleMove(event);
  }, [disabled]);

  const handleMove = useCallback((event: React.MouseEvent | MouseEvent) => {
    if (disabled) return;

    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    let newValue: number;

    if (orientation === 'vertical') {
      const y = event.clientY - rect.top;
      const percentage = 1 - (y / rect.height); // Invert for vertical
      newValue = Math.max(min, Math.min(max, percentage * (max - min) + min));
    } else {
      const x = event.clientX - rect.left;
      const percentage = x / rect.width;
      newValue = Math.max(min, Math.min(max, percentage * (max - min) + min));
    }

    // Round to step
    newValue = Math.round(newValue / step) * step;
    onChange(newValue);
  }, [disabled, orientation, min, max, step, onChange]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Global mouse move and up handlers
  React.useEffect(() => {
    if (!isDragging) return;

    const handleGlobalMouseMove = (event: MouseEvent) => {
      // Find the slider element and call handleMove
      const slider = document.querySelector('.volume-slider') as HTMLElement;
      if (slider) {
        handleMove(event as any);
      }
    };

    const handleGlobalMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener('mousemove', handleGlobalMouseMove);
    document.addEventListener('mouseup', handleGlobalMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove);
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isDragging, handleMove]);

  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className={`volume-control ${className}`}>
      <div
        className={`
          volume-slider relative cursor-pointer select-none
          ${getSizeClass()}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}
        `}
        onMouseDown={handleMouseDown}
      >
        {/* Track */}
        <div className={`
          absolute bg-gray-700 rounded-full
          ${orientation === 'vertical' ? 'w-2 h-full left-1/2 transform -translate-x-1/2' : 'h-2 w-full top-1/2 transform -translate-y-1/2'}
        `} />

        {/* Fill */}
        <div
          className={`
            absolute bg-blue-500 rounded-full transition-all duration-100
            ${orientation === 'vertical'
              ? 'w-2 left-1/2 transform -translate-x-1/2 bottom-0'
              : 'h-2 top-1/2 transform -translate-y-1/2 left-0'
            }
          `}
          style={{
            [orientation === 'vertical' ? 'height' : 'width']: `${percentage}%`
          }}
        />

        {/* Thumb */}
        <div
          className={`
            absolute w-4 h-4 bg-white border-2 border-blue-500 rounded-full
            transform transition-all duration-100
            ${isDragging ? 'scale-110' : 'scale-100'}
            ${disabled ? 'bg-gray-400 border-gray-500' : ''}
          `}
          style={{
            [orientation === 'vertical' ? 'bottom' : 'left']: `calc(${percentage}% - 8px)`,
            [orientation === 'vertical' ? 'left' : 'top']: '50%',
            transform: orientation === 'vertical'
              ? 'translateX(-50%)'
              : 'translateY(-50%)',
          }}
        />

        {/* Volume level indicators */}
        <div className={`
          absolute pointer-events-none
          ${orientation === 'vertical' ? 'right-full mr-2 h-full' : 'bottom-full mb-2 w-full'}
        `}>
          {orientation === 'vertical' ? (
            <div className="flex flex-col justify-between h-full text-xs text-gray-500">
              <span>100</span>
              <span>75</span>
              <span>50</span>
              <span>25</span>
              <span>0</span>
            </div>
          ) : (
            <div className="flex justify-between w-full text-xs text-gray-500">
              <span>0</span>
              <span>25</span>
              <span>50</span>
              <span>75</span>
              <span>100</span>
            </div>
          )}
        </div>
      </div>

      {/* Value display */}
      <div className="value-display mt-2 text-center text-xs text-gray-400">
        {Math.round(value * 100)}%
      </div>
    </div>
  );
};