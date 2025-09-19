'use client';

import React from 'react';

interface PlayButtonProps {
  isPlaying: boolean;
  onToggle?: () => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  variant?: 'primary' | 'secondary';
}

export const PlayButton: React.FC<PlayButtonProps> = ({
  isPlaying,
  onToggle,
  disabled = false,
  size = 'md',
  className = '',
  variant = 'primary',
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };

  const variantClasses = {
    primary: isPlaying
      ? 'bg-red-500 border-red-500 text-white hover:bg-red-600 hover:border-red-600'
      : 'bg-green-500 border-green-500 text-white hover:bg-green-600 hover:border-green-600',
    secondary: isPlaying
      ? 'bg-gray-700 border-gray-600 text-red-400 hover:bg-gray-600 hover:border-gray-500'
      : 'bg-gray-700 border-gray-600 text-green-400 hover:bg-gray-600 hover:border-gray-500',
  };

  const handleClick = () => {
    if (!disabled && onToggle) {
      onToggle();
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className={`
        play-button
        ${sizeClasses[size]}
        rounded-full border-2 flex items-center justify-center
        transition-all duration-200
        ${variantClasses[variant]}
        ${disabled
          ? 'opacity-50 cursor-not-allowed'
          : 'cursor-pointer hover:scale-105 active:scale-95'
        }
        ${className}
      `}
      title={isPlaying ? 'Stop' : 'Play'}
    >
      {isPlaying ? (
        // Stop icon (square)
        <svg
          className="w-1/2 h-1/2"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M6 6h12v12H6z"/>
        </svg>
      ) : (
        // Play icon (triangle)
        <svg
          className="w-1/2 h-1/2 ml-0.5"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M8 5v14l11-7z"/>
        </svg>
      )}
    </button>
  );
};