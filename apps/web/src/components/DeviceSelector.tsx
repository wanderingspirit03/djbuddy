import { useState } from 'react';
import { AudioDevice } from '@djbuddy/shared';

interface DeviceSelectorProps {
  devices: AudioDevice[];
}

export function DeviceSelector({ devices }: DeviceSelectorProps) {
  const [selectedMicrophone, setSelectedMicrophone] = useState<string>('');
  const [selectedSpeaker, setSelectedSpeaker] = useState<string>('');

  const microphones = devices.filter(device => device.kind === 'audioinput');
  const speakers = devices.filter(device => device.kind === 'audiooutput');

  const renderDeviceOption = (device: AudioDevice) => (
    <option key={device.deviceId} value={device.deviceId}>
      {device.label || `${device.kind} device`}
      {device.isDefault ? ' (Default)' : ''}
    </option>
  );

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="microphone-select" className="block text-sm font-medium text-gray-700 mb-2">
          Microphone
        </label>
        <select
          id="microphone-select"
          value={selectedMicrophone}
          onChange={(e) => setSelectedMicrophone(e.target.value)}
          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">Choose microphone...</option>
          {microphones.map(renderDeviceOption)}
        </select>
      </div>

      <div>
        <label htmlFor="speaker-select" className="block text-sm font-medium text-gray-700 mb-2">
          Speaker/Headphones
        </label>
        <select
          id="speaker-select"
          value={selectedSpeaker}
          onChange={(e) => setSelectedSpeaker(e.target.value)}
          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">Choose speaker...</option>
          {speakers.map(renderDeviceOption)}
        </select>
      </div>

      {devices.length === 0 && (
        <div className="text-sm text-gray-500 bg-gray-50 p-3 rounded-lg">
          <p>No audio devices detected. Please ensure your microphone and speakers are connected.</p>
        </div>
      )}

      <div className="text-xs text-gray-500">
        <p>Note: Device switching during active sessions may cause temporary interruptions.</p>
      </div>
    </div>
  );
}