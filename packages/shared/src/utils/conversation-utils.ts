import { TeachingStep, SpeechQueueItem, TeachingContext } from '../types/conversation';

export const getTeachingStepOrder = (): TeachingStep[] => {
  return [
    TeachingStep.DRUMS,
    TeachingStep.BASS,
    TeachingStep.MELODY,
    TeachingStep.RISER,
    TeachingStep.ENERGY_TWEAK,
  ];
};

export const getNextTeachingStep = (currentStep: TeachingStep): TeachingStep | null => {
  const steps = getTeachingStepOrder();
  const currentIndex = steps.indexOf(currentStep);

  if (currentIndex === -1 || currentIndex === steps.length - 1) {
    return null;
  }

  return steps[currentIndex + 1];
};

export const getPreviousTeachingStep = (currentStep: TeachingStep): TeachingStep | null => {
  const steps = getTeachingStepOrder();
  const currentIndex = steps.indexOf(currentStep);

  if (currentIndex <= 0) {
    return null;
  }

  return steps[currentIndex - 1];
};

export const getStepDisplayName = (step: TeachingStep): string => {
  switch (step) {
    case TeachingStep.DRUMS:
      return 'Choose Your Drums';
    case TeachingStep.BASS:
      return 'Add Bass Line';
    case TeachingStep.MELODY:
      return 'Create Melody';
    case TeachingStep.RISER:
      return 'Build Tension';
    case TeachingStep.ENERGY_TWEAK:
      return 'Fine-tune Energy';
    default:
      return 'Unknown Step';
  }
};

export const getStepDescription = (step: TeachingStep): string => {
  switch (step) {
    case TeachingStep.DRUMS:
      return 'Start by selecting a drum pattern that sets the foundation and energy for your track.';
    case TeachingStep.BASS:
      return 'Add a bass line that complements your drums and provides the low-end foundation.';
    case TeachingStep.MELODY:
      return 'Create a memorable melody that will be the main hook of your track.';
    case TeachingStep.RISER:
      return 'Add tension and buildup elements to make your track more exciting.';
    case TeachingStep.ENERGY_TWEAK:
      return 'Fine-tune the overall energy and dynamics of your complete track.';
    default:
      return 'Follow the voice guidance to continue.';
  }
};

export const getStepPrompts = (step: TeachingStep): string[] => {
  switch (step) {
    case TeachingStep.DRUMS:
      return [
        'High-energy electronic drums with punchy kicks',
        'Smooth, laid-back groove with subtle hi-hats',
      ];
    case TeachingStep.BASS:
      return [
        'Deep, rolling bassline that follows the kick pattern',
        'Melodic bass with subtle movement and character',
      ];
    case TeachingStep.MELODY:
      return [
        'Bright, uplifting lead melody with electronic sounds',
        'Atmospheric pads with gentle melodic movement',
      ];
    case TeachingStep.RISER:
      return [
        'Intense white noise riser building to the drop',
        'Subtle tension sweep that adds anticipation',
      ];
    case TeachingStep.ENERGY_TWEAK:
      return [
        'Increase overall intensity and add more percussion',
        'Make it smoother and more atmospheric',
      ];
    default:
      return ['Continue', 'Let me think about it'];
  }
};

export const getEducationalTips = (step: TeachingStep): string[] => {
  switch (step) {
    case TeachingStep.DRUMS:
      return [
        'The kick drum provides the main pulse and should align with the BPM',
        'Hi-hats add texture and can create groove variations',
        'Snare drums typically hit on beats 2 and 4 in electronic music',
      ];
    case TeachingStep.BASS:
      return [
        'Bass frequencies occupy 60-250 Hz and provide the foundation',
        'The bass should complement the kick drum, not compete with it',
        'Sub-bass adds weight, while mid-bass adds punch and character',
      ];
    case TeachingStep.MELODY:
      return [
        'Melodies in electronic music often use scales like minor pentatonic',
        'Repetition with variation keeps melodies catchy but interesting',
        'Consider the frequency range - melodies usually sit above 200 Hz',
      ];
    case TeachingStep.RISER:
      return [
        'Risers create anticipation and energy before drops or new sections',
        'White noise sweeps are common, but filtered sounds work well too',
        'Timing is crucial - risers usually build over 8 or 16 bars',
      ];
    case TeachingStep.ENERGY_TWEAK:
      return [
        'Energy comes from dynamics, not just volume',
        'Consider adding or removing elements to create contrast',
        'Small changes in rhythm can make big differences in feel',
      ];
    default:
      return [];
  }
};

export const createSpeechQueueItem = (
  text: string,
  options?: Partial<SpeechQueueItem>
): SpeechQueueItem => {
  return {
    id: `speech-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    text,
    priority: options?.priority || 'normal',
    scheduledBar: options?.scheduledBar,
    afterAudioComplete: options?.afterAudioComplete || false,
    bargeInPrevention: options?.bargeInPrevention || false,
    educationalContext: options?.educationalContext,
  };
};

export const shouldPreventBargeIn = (currentStep: TeachingStep, isEducational: boolean): boolean => {
  // Prevent barge-in during educational moments or critical teaching steps
  if (isEducational) return true;

  // Always prevent barge-in during the first explanation of each step
  return true;
};

export const calculateStepProgress = (currentStep: TeachingStep, completedActions: string[]): number => {
  const steps = getTeachingStepOrder();
  const currentIndex = steps.indexOf(currentStep);
  const totalSteps = steps.length;

  // Base progress on step completion
  const stepProgress = currentIndex / totalSteps;

  // Add progress within current step based on completed actions
  const actionsInStep = completedActions.filter(action =>
    action.includes(currentStep.toLowerCase())
  ).length;

  const maxActionsPerStep = 3; // Estimate
  const inStepProgress = Math.min(actionsInStep / maxActionsPerStep, 1) / totalSteps;

  return Math.min(stepProgress + inStepProgress, 1);
};

export const generateConversationId = (): string => {
  return `conv-${Date.now()}-${Math.random().toString(36).substr(2, 12)}`;
};

export const formatConversationDuration = (startTime: number, endTime?: number): string => {
  const duration = (endTime || Date.now()) - startTime;
  const minutes = Math.floor(duration / 60000);
  const seconds = Math.floor((duration % 60000) / 1000);

  if (minutes === 0) {
    return `${seconds}s`;
  }

  return `${minutes}m ${seconds}s`;
};