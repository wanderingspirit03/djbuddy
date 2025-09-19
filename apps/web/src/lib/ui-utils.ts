import { AudioSlot, TeachingStep, SpeechQueueItem } from '@djbuddy/shared';

/**
 * Format time in seconds to mm:ss format
 */
export function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

/**
 * Format BPM with units
 */
export function formatBpm(bpm: number): string {
  return `${bpm} BPM`;
}

/**
 * Get display name for audio slot
 */
export function getSlotDisplayName(slot: AudioSlot): string {
  switch (slot) {
    case AudioSlot.DRUMS:
      return 'Drums';
    case AudioSlot.BASS:
      return 'Bass';
    case AudioSlot.MELODY:
      return 'Melody';
    case AudioSlot.SFX:
      return 'SFX';
    default:
      return 'Unknown';
  }
}

/**
 * Get color for audio slot
 */
export function getSlotColor(slot: AudioSlot): string {
  switch (slot) {
    case AudioSlot.DRUMS:
      return 'bg-red-500';
    case AudioSlot.BASS:
      return 'bg-blue-500';
    case AudioSlot.MELODY:
      return 'bg-green-500';
    case AudioSlot.SFX:
      return 'bg-purple-500';
    default:
      return 'bg-gray-500';
  }
}

/**
 * Calculate current bar from elapsed time and BPM
 */
export function calculateCurrentBar(elapsedTime: number, bpm: number): number {
  const beatsPerBar = 4;
  const secondsPerBeat = 60 / bpm;
  const barDuration = beatsPerBar * secondsPerBeat;
  return Math.floor(elapsedTime / barDuration);
}

/**
 * Get display name for teaching step
 */
export function getStepDisplayName(step: TeachingStep): string {
  switch (step) {
    case TeachingStep.DRUMS:
      return 'Drums';
    case TeachingStep.BASS:
      return 'Bass';
    case TeachingStep.MELODY:
      return 'Melody';
    case TeachingStep.RISER:
      return 'Riser';
    case TeachingStep.ENERGY_TWEAK:
      return 'Energy Tweak';
    default:
      return 'Unknown Step';
  }
}

/**
 * Get description for teaching step
 */
export function getStepDescription(step: TeachingStep): string {
  switch (step) {
    case TeachingStep.DRUMS:
      return 'Create compelling drum patterns and beats that form the foundation of your track.';
    case TeachingStep.BASS:
      return 'Add a bassline that complements your drums and provides harmonic foundation.';
    case TeachingStep.MELODY:
      return 'Create memorable melodies and harmonies that will be the hook of your track.';
    case TeachingStep.RISER:
      return 'Add tension and buildup elements to make your track more exciting and dynamic.';
    case TeachingStep.ENERGY_TWEAK:
      return 'Fine-tune the overall energy and intensity to perfect your track.';
    default:
      return 'Continue your music production journey.';
  }
}

/**
 * Get educational tips for teaching step
 */
export function getEducationalTips(step: TeachingStep): string[] {
  switch (step) {
    case TeachingStep.DRUMS:
      return [
        'The kick drum defines the beat',
        'Hi-hats add energy and movement',
        'Try different tempos to find your groove'
      ];
    case TeachingStep.BASS:
      return [
        'Bass provides the harmonic foundation',
        'Follow the kick drum for rhythm',
        'Keep it simple but effective'
      ];
    case TeachingStep.MELODY:
      return [
        'Melody should be memorable and catchy',
        'Start with a simple motif',
        'Make sure it sits well in the mix'
      ];
    case TeachingStep.RISER:
      return [
        'Build tension gradually',
        'Use filters and effects for excitement',
        'Time the peak with the drop'
      ];
    case TeachingStep.ENERGY_TWEAK:
      return [
        'Balance is key - no element should overpower',
        'A/B test with reference tracks',
        'Less is often more in the final stages'
      ];
    default:
      return ['Keep learning and creating!'];
  }
}

/**
 * Get ordered teaching steps
 */
export function getOrderedTeachingSteps(): TeachingStep[] {
  return [
    TeachingStep.DRUMS,
    TeachingStep.BASS,
    TeachingStep.MELODY,
    TeachingStep.RISER,
    TeachingStep.ENERGY_TWEAK,
  ];
}

/**
 * Get step progress as percentage
 */
export function getStepProgress(currentStep: TeachingStep): number {
  const steps = getOrderedTeachingSteps();
  const currentIndex = steps.indexOf(currentStep);
  return currentIndex >= 0 ? (currentIndex / (steps.length - 1)) * 100 : 0;
}

/**
 * Get next teaching step
 */
export function getNextTeachingStep(currentStep: TeachingStep): TeachingStep | null {
  const steps = getOrderedTeachingSteps();
  const currentIndex = steps.indexOf(currentStep);
  return currentIndex >= 0 && currentIndex < steps.length - 1 ? steps[currentIndex + 1] : null;
}

/**
 * Get previous teaching step
 */
export function getPreviousTeachingStep(currentStep: TeachingStep): TeachingStep | null {
  const steps = getOrderedTeachingSteps();
  const currentIndex = steps.indexOf(currentStep);
  return currentIndex > 0 ? steps[currentIndex - 1] : null;
}

/**
 * Get step color based on progress
 */
export function getStepColor(step: TeachingStep, currentStep: TeachingStep): string {
  const steps = getOrderedTeachingSteps();
  const stepIndex = steps.indexOf(step);
  const currentIndex = steps.indexOf(currentStep);

  if (stepIndex < currentIndex) {
    return 'text-green-500'; // Completed
  } else if (stepIndex === currentIndex) {
    return 'text-blue-500'; // Current
  } else {
    return 'text-gray-400'; // Future
  }
}

/**
 * Generate conversation ID
 */
export function generateConversationId(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `conv_${timestamp}_${random}`;
}

/**
 * Create speech queue item
 */
export function createSpeechQueueItem(text: string, options: Partial<SpeechQueueItem> = {}): SpeechQueueItem {
  return {
    id: options.id || `speech_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    text: options.text || text,
    priority: options.priority || 'normal',
    scheduledBar: options.scheduledBar,
    afterAudioComplete: options.afterAudioComplete || false,
    bargeInPrevention: options.bargeInPrevention || false,
    educationalContext: options.educationalContext,
  };
}

/**
 * Validate audio URL format
 */
export function isValidAudioUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return ['http:', 'https:', 'blob:', 'data:'].includes(parsed.protocol);
  } catch {
    return false;
  }
}

/**
 * Get step icon name
 */
export function getStepIcon(step: TeachingStep): string {
  switch (step) {
    case TeachingStep.DRUMS:
      return 'drum';
    case TeachingStep.BASS:
      return 'bass';
    case TeachingStep.MELODY:
      return 'melody';
    case TeachingStep.RISER:
      return 'riser';
    case TeachingStep.ENERGY_TWEAK:
      return 'energy';
    default:
      return 'music';
  }
}

/**
 * Calculate bar position from elapsed time and BPM
 */
export function calculateBarPosition(elapsedTime: number, bpm: number): number {
  return calculateCurrentBar(elapsedTime, bpm);
}

/**
 * Get teaching step order (alias for getOrderedTeachingSteps)
 */
export function getTeachingStepOrder(): TeachingStep[] {
  return getOrderedTeachingSteps();
}

/**
 * Get step prompts for teaching step
 */
export function getStepPrompts(step: TeachingStep): string[] {
  switch (step) {
    case TeachingStep.DRUMS:
      return [
        'Let\'s create a kick pattern',
        'Add some hi-hats for energy',
        'Try a different tempo'
      ];
    case TeachingStep.BASS:
      return [
        'Match the bass to the kick',
        'Create a simple bassline',
        'Add some sub-bass'
      ];
    case TeachingStep.MELODY:
      return [
        'Create a catchy melody',
        'Try different scales',
        'Layer some harmonies'
      ];
    case TeachingStep.RISER:
      return [
        'Build up the tension',
        'Add filter sweeps',
        'Create anticipation'
      ];
    case TeachingStep.ENERGY_TWEAK:
      return [
        'Balance the mix',
        'Add final polish',
        'Check the overall energy'
      ];
    default:
      return ['Continue creating!'];
  }
}