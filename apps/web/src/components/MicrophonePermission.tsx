'use client';

import React, { useState, useEffect } from 'react';

interface MicrophonePermissionProps {
  onPermissionGranted?: () => void;
  onPermissionDenied?: () => void;
  className?: string;
}

interface PermissionState {
  granted: boolean;
  denied: boolean;
  prompt: boolean;
  error?: string;
  devices: MediaDeviceInfo[];
}

export const MicrophonePermission: React.FC<MicrophonePermissionProps> = ({
  onPermissionGranted,
  onPermissionDenied,
  className = '',
}) => {
  const [permissionState, setPermissionState] = useState<PermissionState>({
    granted: false,
    denied: false,
    prompt: true,
    devices: [],
  });
  const [isRequesting, setIsRequesting] = useState(false);

  // Check current permission status
  const checkPermissionStatus = async () => {
    try {
      // Try to get user media to check permission
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Permission granted - get devices
      const devices = await navigator.mediaDevices.enumerateDevices();
      const audioInputs = devices.filter(device => device.kind === 'audioinput');

      // Clean up stream
      stream.getTracks().forEach(track => track.stop());

      setPermissionState({
        granted: true,
        denied: false,
        prompt: false,
        devices: audioInputs,
      });

      onPermissionGranted?.();

    } catch (error) {
      if (error instanceof Error) {
        if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
          setPermissionState({
            granted: false,
            denied: true,
            prompt: false,
            error: 'Microphone permission denied',
            devices: [],
          });
          onPermissionDenied?.();
        } else {
          setPermissionState({
            granted: false,
            denied: false,
            prompt: true,
            error: error.message,
            devices: [],
          });
        }
      }
    }
  };

  // Request microphone permission
  const requestPermission = async () => {
    setIsRequesting(true);
    try {
      await checkPermissionStatus();
    } finally {
      setIsRequesting(false);
    }
  };

  // Check permission on mount
  useEffect(() => {
    checkPermissionStatus();
  }, []);

  // Listen for permission changes
  useEffect(() => {
    const handlePermissionChange = () => {
      checkPermissionStatus();
    };

    // Listen for device changes
    navigator.mediaDevices.addEventListener('devicechange', handlePermissionChange);

    return () => {
      navigator.mediaDevices.removeEventListener('devicechange', handlePermissionChange);
    };
  }, []);

  if (permissionState.granted) {
    return (
      <div className={`microphone-permission granted bg-green-500/10 border border-green-500 rounded-lg p-4 ${className}`}>
        <div className="flex items-center space-x-3">
          <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
          <div>
            <div className="text-green-700 font-medium">Microphone Access Granted</div>
            <div className="text-green-600 text-sm">
              {permissionState.devices.length} audio input device(s) detected
            </div>
          </div>
        </div>

        {/* Device List */}
        {permissionState.devices.length > 0 && (
          <div className="mt-3 space-y-1">
            {permissionState.devices.map((device, index) => (
              <div key={device.deviceId} className="text-sm text-green-600 pl-9">
                {device.label || `Microphone ${index + 1}`}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (permissionState.denied) {
    return (
      <div className={`microphone-permission denied bg-red-500/10 border border-red-500 rounded-lg p-4 ${className}`}>
        <div className="flex items-center space-x-3">
          <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="flex-1">
            <div className="text-red-700 font-medium">Microphone Access Denied</div>
            <div className="text-red-600 text-sm">
              {permissionState.error || 'Please enable microphone access to use voice features'}
            </div>
          </div>
        </div>

        <div className="mt-4">
          <button
            onClick={requestPermission}
            disabled={isRequesting}
            className={`
              px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-medium
              transition-all duration-200
              ${isRequesting
                ? 'opacity-50 cursor-not-allowed'
                : 'hover:bg-red-600 hover:scale-105 active:scale-95'
              }
            `}
          >
            {isRequesting ? 'Requesting...' : 'Try Again'}
          </button>

          <div className="mt-3 text-xs text-red-600">
            <strong>To enable manually:</strong>
            <ul className="list-disc list-inside mt-1 space-y-1">
              <li>Click the microphone icon in your browser's address bar</li>
              <li>Select "Always allow" for this site</li>
              <li>Refresh the page</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // Prompt state
  return (
    <div className={`microphone-permission prompt bg-blue-500/10 border border-blue-500 rounded-lg p-4 ${className}`}>
      <div className="flex items-center space-x-3">
        <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
          <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
          </svg>
        </div>
        <div className="flex-1">
          <div className="text-blue-700 font-medium">Microphone Access Required</div>
          <div className="text-blue-600 text-sm">
            DJ Buddy needs microphone access for voice interaction with your AI music coach
          </div>
        </div>
      </div>

      <div className="mt-4">
        <button
          onClick={requestPermission}
          disabled={isRequesting}
          className={`
            px-6 py-3 bg-blue-500 text-white rounded-lg font-medium
            transition-all duration-200
            ${isRequesting
              ? 'opacity-50 cursor-not-allowed'
              : 'hover:bg-blue-600 hover:scale-105 active:scale-95'
            }
          `}
        >
          {isRequesting ? (
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Requesting Access...</span>
            </div>
          ) : (
            'Enable Microphone'
          )}
        </button>

        <div className="mt-3 text-xs text-blue-600">
          <div className="mb-2">
            <strong>Why we need this:</strong>
          </div>
          <ul className="list-disc list-inside space-y-1">
            <li>Talk to your AI music coach</li>
            <li>Get real-time guidance and tips</li>
            <li>Voice-controlled music creation</li>
            <li>Interactive learning experience</li>
          </ul>
        </div>
      </div>

      {permissionState.error && (
        <div className="mt-3 p-2 bg-red-500/10 border border-red-500/20 rounded text-xs text-red-600">
          Error: {permissionState.error}
        </div>
      )}
    </div>
  );
};