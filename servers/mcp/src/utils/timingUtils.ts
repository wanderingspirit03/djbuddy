/**
 * Timing Utilities for Bar-Synchronized Music Generation
 * Provides precise timing calculations for musical content
 */

import { API_CONSTANTS, AUDIO_CONSTANTS } from '../shared';

/**
 * Musical timing configuration
 */
export interface TimingConfig {
  bpm: number;
  bars: number;
  beatsPerBar?: number;
  timeSignature?: string;
}

/**
 * Timing calculation result
 */
export interface TimingResult {
  durationMs: number;
  durationSeconds: number;
  bars: number;
  bpm: number;
  beatsPerBar: number;
  beatDurationMs: number;
  barDurationMs: number;
}

/**
 * Calculate precise timing for musical content
 */
export function calculateMusicTiming(config: TimingConfig): TimingResult {
  const bpm = config.bpm || API_CONSTANTS.DEFAULT_BPM;
  const bars = config.bars || API_CONSTANTS.DEFAULT_BARS;
  const beatsPerBar = config.beatsPerBar || 4; // Standard 4/4 time

  // Calculate beat duration: 60 seconds / BPM = seconds per beat
  const beatDurationSeconds = 60 / bpm;
  const beatDurationMs = beatDurationSeconds * 1000;

  // Calculate bar duration
  const barDurationMs = beatDurationMs * beatsPerBar;

  // Calculate total duration
  const durationMs = barDurationMs * bars;
  const durationSeconds = durationMs / 1000;

  return {
    durationMs,
    durationSeconds,
    bars,
    bpm,
    beatsPerBar,
    beatDurationMs,
    barDurationMs
  };
}

/**
 * Calculate bars from duration and BPM
 */
export function calculateBarsFromDuration(durationMs: number, bpm: number, beatsPerBar: number = 4): number {
  const beatDurationMs = (60 / bpm) * 1000;
  const barDurationMs = beatDurationMs * beatsPerBar;
  return Math.round(durationMs / barDurationMs);
}

/**
 * Quantize duration to nearest bar boundary
 */
export function quantizeToBars(durationMs: number, bpm: number, beatsPerBar: number = 4): TimingResult {
  const bars = calculateBarsFromDuration(durationMs, bpm, beatsPerBar);
  return calculateMusicTiming({ bpm, bars, beatsPerBar });
}

/**
 * Generate timing for 8-bar segments (standard for DJ mixing)
 */
export function generate8BarTiming(bpm: number): TimingResult {
  return calculateMusicTiming({ bpm, bars: 8, beatsPerBar: 4 });
}

/**
 * Generate timing for 16-bar segments (common for verse/chorus)
 */
export function generate16BarTiming(bpm: number): TimingResult {
  return calculateMusicTiming({ bpm, bars: 16, beatsPerBar: 4 });
}

/**
 * Calculate crossfade timing for smooth transitions
 */
export function calculateCrossfadeTiming(bpm: number, crossfadeBars: number = 2): {
  crossfadeDurationMs: number;
  crossfadeStartOffsetMs: number;
} {
  const timing = calculateMusicTiming({ bpm, bars: crossfadeBars });

  return {
    crossfadeDurationMs: timing.durationMs,
    crossfadeStartOffsetMs: timing.durationMs / 2 // Start crossfade halfway through the crossfade period
  };
}

/**
 * Validate and constrain timing parameters for ElevenLabs API
 */
export function constrainTimingForAPI(timing: TimingResult): TimingResult {
  const minMs = 10000; // 10 seconds minimum
  const maxMs = 300000; // 5 minutes maximum

  let constrainedMs = Math.max(minMs, Math.min(maxMs, timing.durationMs));

  // If we had to constrain, recalculate the bars
  if (constrainedMs !== timing.durationMs) {
    const constrainedBars = calculateBarsFromDuration(constrainedMs, timing.bpm, timing.beatsPerBar);
    return calculateMusicTiming({
      bpm: timing.bpm,
      bars: constrainedBars,
      beatsPerBar: timing.beatsPerBar
    });
  }

  return timing;
}

/**
 * Create timing markers for bar-synchronized playback
 */
export function createBarMarkers(timing: TimingResult): Array<{
  bar: number;
  beat: number;
  timeMs: number;
  timeSeconds: number;
}> {
  const markers = [];

  for (let bar = 1; bar <= timing.bars; bar++) {
    for (let beat = 1; beat <= timing.beatsPerBar; beat++) {
      const timeMs = ((bar - 1) * timing.beatsPerBar + (beat - 1)) * timing.beatDurationMs;
      markers.push({
        bar,
        beat,
        timeMs,
        timeSeconds: timeMs / 1000
      });
    }
  }

  return markers;
}

/**
 * Calculate BPM from audio duration and bar count
 */
export function calculateBPMFromDuration(durationMs: number, bars: number, beatsPerBar: number = 4): number {
  const totalBeats = bars * beatsPerBar;
  const durationSeconds = durationMs / 1000;
  const bpm = (totalBeats * 60) / durationSeconds;
  return Math.round(bpm);
}

/**
 * Sync timing between two tracks for mixing
 */
export function syncTracks(track1Timing: TimingResult, track2Timing: TimingResult): {
  syncedBPM: number;
  track1AdjustedTiming: TimingResult;
  track2AdjustedTiming: TimingResult;
} {
  // Use the average BPM for sync
  const syncedBPM = Math.round((track1Timing.bpm + track2Timing.bpm) / 2);

  return {
    syncedBPM,
    track1AdjustedTiming: calculateMusicTiming({
      bpm: syncedBPM,
      bars: track1Timing.bars,
      beatsPerBar: track1Timing.beatsPerBar
    }),
    track2AdjustedTiming: calculateMusicTiming({
      bpm: syncedBPM,
      bars: track2Timing.bars,
      beatsPerBar: track2Timing.beatsPerBar
    })
  };
}

/**
 * Common BPM ranges for different electronic music genres
 */
export const GENRE_BPM_RANGES = {
  house: { min: 120, max: 130, default: 125 },
  techno: { min: 120, max: 140, default: 130 },
  trance: { min: 128, max: 140, default: 134 },
  dubstep: { min: 138, max: 142, default: 140 },
  drumAndBass: { min: 160, max: 180, default: 170 },
  ambient: { min: 60, max: 90, default: 75 },
  trap: { min: 140, max: 160, default: 150 },
  future: { min: 120, max: 140, default: 128 }
} as const;

/**
 * Get suggested BPM for a genre
 */
export function getBPMForGenre(genre: keyof typeof GENRE_BPM_RANGES): number {
  return GENRE_BPM_RANGES[genre]?.default || API_CONSTANTS.DEFAULT_BPM;
}

/**
 * Validate BPM for a genre
 */
export function validateBPMForGenre(bpm: number, genre: keyof typeof GENRE_BPM_RANGES): boolean {
  const range = GENRE_BPM_RANGES[genre];
  if (!range) return true; // Unknown genre, allow any BPM
  return bpm >= range.min && bpm <= range.max;
}