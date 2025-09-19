import { AudioSlot, BarEvent } from '@djbuddy/shared';
import { AudioEngine } from './AudioEngine';

export interface ScheduledAction {
  id: string;
  type: 'play' | 'stop' | 'crossfade' | 'volume' | 'speech';
  targetBar: number;
  slot?: AudioSlot;
  data?: any;
  executed: boolean;
  priority: number; // Higher numbers execute first
}

export interface BarSyncConfig {
  bpm: number;
  beatsPerBar: number;
  lookaheadBars: number; // How many bars ahead to schedule
  syncBoundaries: number[]; // Valid bar boundaries for sync (e.g., [4, 8])
}

export class BarSyncScheduler extends EventTarget {
  private audioEngine: AudioEngine;
  private config: BarSyncConfig;
  private scheduledActions: ScheduledAction[] = [];
  private isRunning = false;
  private updateInterval: number | null = null;
  private currentBar = 0;
  private lastExecutedBar = -1;

  constructor(audioEngine: AudioEngine, config: Partial<BarSyncConfig> = {}) {
    super();
    this.audioEngine = audioEngine;
    this.config = {
      bpm: 120,
      beatsPerBar: 4,
      lookaheadBars: 2,
      syncBoundaries: [4, 8],
      ...config,
    };

    // Listen to audio engine bar changes
    this.audioEngine.addEventListener('bar_changed', this.handleBarChange.bind(this));
  }

  start(): void {
    if (this.isRunning) return;

    this.isRunning = true;
    this.currentBar = this.audioEngine.bar;
    this.lastExecutedBar = this.currentBar - 1;

    // Start the scheduler update loop
    this.updateInterval = window.setInterval(() => {
      this.processScheduledActions();
    }, 50); // Check every 50ms for precision

    this.dispatchEvent(new CustomEvent('scheduler_started'));
  }

  stop(): void {
    if (!this.isRunning) return;

    this.isRunning = false;

    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }

    // Clear all pending actions
    this.scheduledActions = [];

    this.dispatchEvent(new CustomEvent('scheduler_stopped'));
  }

  /**
   * Schedule a track change at the next valid bar boundary
   */
  scheduleTrackChange(slot: AudioSlot, trackId: string, options: {
    atBar?: number;
    crossfadeDuration?: number;
    priority?: number;
  } = {}): string {
    const targetBar = options.atBar || this.getNextSyncBoundary();
    const actionId = this.generateActionId();

    const action: ScheduledAction = {
      id: actionId,
      type: 'crossfade',
      targetBar,
      slot,
      data: {
        trackId,
        crossfadeDuration: options.crossfadeDuration || 60,
      },
      executed: false,
      priority: options.priority || 5,
    };

    this.addScheduledAction(action);
    return actionId;
  }

  /**
   * Schedule speech to be queued after the current audio section completes
   */
  scheduleSpeech(text: string, options: {
    afterBar?: number;
    priority?: number;
    waitForAudio?: boolean;
  } = {}): string {
    const targetBar = options.afterBar || this.currentBar + 1;
    const actionId = this.generateActionId();

    const action: ScheduledAction = {
      id: actionId,
      type: 'speech',
      targetBar,
      data: {
        text,
        waitForAudio: options.waitForAudio || false,
      },
      executed: false,
      priority: options.priority || 3,
    };

    this.addScheduledAction(action);
    return actionId;
  }

  /**
   * Schedule volume changes at specific bars
   */
  scheduleVolumeChange(slot: AudioSlot, volume: number, options: {
    atBar?: number;
    fadeDuration?: number;
    priority?: number;
  } = {}): string {
    const targetBar = options.atBar || this.currentBar + 1;
    const actionId = this.generateActionId();

    const action: ScheduledAction = {
      id: actionId,
      type: 'volume',
      targetBar,
      slot,
      data: {
        volume,
        fadeDuration: options.fadeDuration || 100,
      },
      executed: false,
      priority: options.priority || 4,
    };

    this.addScheduledAction(action);
    return actionId;
  }

  /**
   * Schedule riser effects for bar 8 buildups
   */
  scheduleRiser(slot: AudioSlot, options: {
    buildupBars?: number;
    peakBar?: number;
    priority?: number;
  } = {}): string {
    const peakBar = options.peakBar || this.getNextBoundary(8);
    const buildupBars = options.buildupBars || 4;
    const startBar = peakBar - buildupBars;
    const actionId = this.generateActionId();

    const action: ScheduledAction = {
      id: actionId,
      type: 'crossfade',
      targetBar: startBar,
      slot,
      data: {
        type: 'riser',
        buildupBars,
        peakBar,
      },
      executed: false,
      priority: options.priority || 6,
    };

    this.addScheduledAction(action);
    return actionId;
  }

  /**
   * Cancel a scheduled action
   */
  cancelAction(actionId: string): boolean {
    const index = this.scheduledActions.findIndex(action => action.id === actionId);
    if (index >= 0) {
      this.scheduledActions.splice(index, 1);
      this.dispatchEvent(new CustomEvent('action_cancelled', { detail: { actionId } }));
      return true;
    }
    return false;
  }

  /**
   * Get the next valid sync boundary (4 or 8 bar)
   */
  private getNextSyncBoundary(): number {
    const currentBar = this.currentBar;
    const boundaries = this.config.syncBoundaries;

    for (const boundary of boundaries) {
      const nextBoundary = Math.ceil((currentBar + 1) / boundary) * boundary;
      if (nextBoundary > currentBar) {
        return nextBoundary;
      }
    }

    // Default to 8-bar boundary if none found
    return Math.ceil((currentBar + 1) / 8) * 8;
  }

  /**
   * Get the next boundary of a specific size
   */
  private getNextBoundary(boundarySize: number): number {
    return Math.ceil((this.currentBar + 1) / boundarySize) * boundarySize;
  }

  private addScheduledAction(action: ScheduledAction): void {
    this.scheduledActions.push(action);

    // Sort by target bar, then by priority (higher priority first)
    this.scheduledActions.sort((a, b) => {
      if (a.targetBar !== b.targetBar) {
        return a.targetBar - b.targetBar;
      }
      return b.priority - a.priority;
    });

    this.dispatchEvent(new CustomEvent('action_scheduled', {
      detail: { action }
    }));
  }

  private handleBarChange(event: CustomEvent): void {
    this.currentBar = event.detail.data.bar;
  }

  private processScheduledActions(): void {
    if (!this.isRunning) return;

    const currentBar = this.currentBar;

    // Only process actions if we've moved to a new bar
    if (currentBar <= this.lastExecutedBar) return;

    const actionsToExecute = this.scheduledActions.filter(
      action => action.targetBar <= currentBar && !action.executed
    );

    actionsToExecute.forEach(action => {
      this.executeAction(action);
      action.executed = true;
    });

    // Remove executed actions
    this.scheduledActions = this.scheduledActions.filter(action => !action.executed);

    this.lastExecutedBar = currentBar;
  }

  private executeAction(action: ScheduledAction): void {
    try {
      switch (action.type) {
        case 'crossfade':
          this.executeCrossfadeAction(action);
          break;
        case 'volume':
          this.executeVolumeAction(action);
          break;
        case 'speech':
          this.executeSpeechAction(action);
          break;
        case 'play':
          this.executePlayAction(action);
          break;
        case 'stop':
          this.executeStopAction(action);
          break;
      }

      this.dispatchEvent(new CustomEvent('action_executed', {
        detail: { action }
      }));
    } catch (error) {
      this.dispatchEvent(new CustomEvent('action_error', {
        detail: { action, error }
      }));
    }
  }

  private executeCrossfadeAction(action: ScheduledAction): void {
    if (!action.slot) return;

    const { trackId, crossfadeDuration, type } = action.data;

    if (type === 'riser') {
      // Handle riser effects
      this.dispatchEvent(new CustomEvent('riser_triggered', {
        detail: {
          slot: action.slot,
          buildupBars: action.data.buildupBars,
          peakBar: action.data.peakBar
        }
      }));
    } else {
      // Handle track crossfade
      this.dispatchEvent(new CustomEvent('track_change_requested', {
        detail: {
          slot: action.slot,
          trackId,
          crossfadeDuration
        }
      }));
    }
  }

  private executeVolumeAction(action: ScheduledAction): void {
    if (!action.slot) return;

    const { volume, fadeDuration } = action.data;

    // Use the audio engine's volume control with fading
    // This would need to be enhanced to support fade duration
    this.audioEngine.setSlotVolume(action.slot, volume);
  }

  private executeSpeechAction(action: ScheduledAction): void {
    const { text, waitForAudio } = action.data;

    this.dispatchEvent(new CustomEvent('speech_queued', {
      detail: { text, waitForAudio }
    }));
  }

  private executePlayAction(action: ScheduledAction): void {
    if (!action.slot) return;
    this.audioEngine.playSlot(action.slot);
  }

  private executeStopAction(action: ScheduledAction): void {
    if (!action.slot) return;
    this.audioEngine.stopSlot(action.slot);
  }

  private generateActionId(): string {
    return `action_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Getters
  get running(): boolean { return this.isRunning; }
  get bar(): number { return this.currentBar; }
  get pendingActions(): ScheduledAction[] { return [...this.scheduledActions]; }
  get nextSyncBoundary(): number { return this.getNextSyncBoundary(); }

  // Configuration
  setBPM(bpm: number): void {
    this.config.bpm = bpm;
    this.dispatchEvent(new CustomEvent('bpm_changed', { detail: { bpm } }));
  }

  setSyncBoundaries(boundaries: number[]): void {
    this.config.syncBoundaries = boundaries;
  }

  dispose(): void {
    this.stop();
    this.audioEngine.removeEventListener('bar_changed', this.handleBarChange.bind(this));
  }
}