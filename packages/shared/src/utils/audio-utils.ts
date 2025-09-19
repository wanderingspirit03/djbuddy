import { AudioSlot } from '../types/audio';

export const calculateBarDuration = (bpm: number): number => {
  // Calculate duration of one bar in milliseconds
  // 4/4 time signature, so 4 beats per bar
  const beatsPerMinute = bpm;
  const beatsPerBar = 4;
  const millisecondsPerMinute = 60 * 1000;

  return (beatsPerBar / beatsPerMinute) * millisecondsPerMinute;
};

export const calculateBarPosition = (currentTime: number, bpm: number, startTime: number = 0): number => {
  const barDuration = calculateBarDuration(bpm);
  const elapsed = currentTime - startTime;
  return Math.floor(elapsed / barDuration);
};

export const calculateNextBarTime = (currentTime: number, bpm: number, startTime: number = 0): number => {
  const barDuration = calculateBarDuration(bpm);
  const elapsed = currentTime - startTime;
  const currentBar = Math.floor(elapsed / barDuration);
  const nextBarStart = startTime + (currentBar + 1) * barDuration;

  return nextBarStart;
};

export const scheduleAtBarBoundary = (targetBar: number, bpm: number, startTime: number = 0): number => {
  const barDuration = calculateBarDuration(bpm);
  return startTime + (targetBar * barDuration);
};

export const formatTime = (milliseconds: number): string => {
  const minutes = Math.floor(milliseconds / 60000);
  const seconds = Math.floor((milliseconds % 60000) / 1000);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

export const formatBpm = (bpm: number): string => {
  return `${Math.round(bpm)} BPM`;
};

export const getSlotDisplayName = (slot: AudioSlot): string => {
  switch (slot) {
    case AudioSlot.DRUMS:
      return 'Drums';
    case AudioSlot.BASS:
      return 'Bass';
    case AudioSlot.MELODY:
      return 'Melody';
    case AudioSlot.SFX:
      return 'Effects';
    default:
      return 'Unknown';
  }
};

export const getSlotColor = (slot: AudioSlot): string => {
  switch (slot) {
    case AudioSlot.DRUMS:
      return '#ef4444'; // red
    case AudioSlot.BASS:
      return '#3b82f6'; // blue
    case AudioSlot.MELODY:
      return '#10b981'; // emerald
    case AudioSlot.SFX:
      return '#f59e0b'; // amber
    default:
      return '#6b7280'; // gray
  }
};

export const normalizeVolume = (volume: number): number => {
  return Math.max(0, Math.min(1, volume));
};

export const dbToLinear = (db: number): number => {
  return Math.pow(10, db / 20);
};

export const linearToDb = (linear: number): number => {
  return 20 * Math.log10(Math.max(0.001, linear));
};

export const createCrossfadeCurve = (type: 'linear' | 'exponential' | 'logarithmic', samples: number): Float32Array => {
  const curve = new Float32Array(samples);

  for (let i = 0; i < samples; i++) {
    const x = i / (samples - 1);

    switch (type) {
      case 'linear':
        curve[i] = x;
        break;
      case 'exponential':
        curve[i] = x * x;
        break;
      case 'logarithmic':
        curve[i] = Math.sqrt(x);
        break;
    }
  }

  return curve;
};