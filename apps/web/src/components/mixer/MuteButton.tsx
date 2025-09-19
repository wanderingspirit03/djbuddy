'use client';

import React from 'react';

interface MuteButtonProps {
  isMuted: boolean;
  onToggle: (muted: boolean) => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const MuteButton: React.FC<MuteButtonProps> = ({
  isMuted,
  onToggle,
  disabled = false,
  size = 'md',
  className = '',
}) => {
  const sizeClasses = {
    sm: 'w-6 h-6 text-xs',
    md: 'w-8 h-8 text-sm',
    lg: 'w-10 h-10 text-base',
  };

  const handleClick = () => {
    if (!disabled) {
      onToggle(!isMuted);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className={`
        mute-button
        ${sizeClasses[size]}
        rounded-full border-2 font-bold
        transition-all duration-200
        ${isMuted
          ? 'bg-red-500 border-red-500 text-white hover:bg-red-600 hover:border-red-600'
          : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600 hover:border-gray-500 hover:text-white'
        }
        ${disabled
          ? 'opacity-50 cursor-not-allowed'
          : 'cursor-pointer hover:scale-105 active:scale-95'
        }
        ${className}
      `}
      title={isMuted ? 'Unmute' : 'Mute'}
    >
      {isMuted ? (
        // Muted icon (speaker with X)
        <svg
          className="w-full h-full p-1"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
        </svg>
      ) : (
        // Unmuted icon (speaker)
        <svg
          className="w-full h-full p-1"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
        </svg>
      )}
    </button>
  );
};