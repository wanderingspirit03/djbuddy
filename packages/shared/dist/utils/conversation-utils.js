"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatConversationDuration = exports.generateConversationId = exports.calculateStepProgress = exports.shouldPreventBargeIn = exports.createSpeechQueueItem = exports.getEducationalTips = exports.getStepPrompts = exports.getStepDescription = exports.getStepDisplayName = exports.getPreviousTeachingStep = exports.getNextTeachingStep = exports.getTeachingStepOrder = void 0;
const conversation_1 = require("../types/conversation");
const getTeachingStepOrder = () => {
    return [
        conversation_1.TeachingStep.DRUMS,
        conversation_1.TeachingStep.BASS,
        conversation_1.TeachingStep.MELODY,
        conversation_1.TeachingStep.RISER,
        conversation_1.TeachingStep.ENERGY_TWEAK,
    ];
};
exports.getTeachingStepOrder = getTeachingStepOrder;
const getNextTeachingStep = (currentStep) => {
    const steps = (0, exports.getTeachingStepOrder)();
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex === -1 || currentIndex === steps.length - 1) {
        return null;
    }
    return steps[currentIndex + 1];
};
exports.getNextTeachingStep = getNextTeachingStep;
const getPreviousTeachingStep = (currentStep) => {
    const steps = (0, exports.getTeachingStepOrder)();
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex <= 0) {
        return null;
    }
    return steps[currentIndex - 1];
};
exports.getPreviousTeachingStep = getPreviousTeachingStep;
const getStepDisplayName = (step) => {
    switch (step) {
        case conversation_1.TeachingStep.DRUMS:
            return 'Choose Your Drums';
        case conversation_1.TeachingStep.BASS:
            return 'Add Bass Line';
        case conversation_1.TeachingStep.MELODY:
            return 'Create Melody';
        case conversation_1.TeachingStep.RISER:
            return 'Build Tension';
        case conversation_1.TeachingStep.ENERGY_TWEAK:
            return 'Fine-tune Energy';
        default:
            return 'Unknown Step';
    }
};
exports.getStepDisplayName = getStepDisplayName;
const getStepDescription = (step) => {
    switch (step) {
        case conversation_1.TeachingStep.DRUMS:
            return 'Start by selecting a drum pattern that sets the foundation and energy for your track.';
        case conversation_1.TeachingStep.BASS:
            return 'Add a bass line that complements your drums and provides the low-end foundation.';
        case conversation_1.TeachingStep.MELODY:
            return 'Create a memorable melody that will be the main hook of your track.';
        case conversation_1.TeachingStep.RISER:
            return 'Add tension and buildup elements to make your track more exciting.';
        case conversation_1.TeachingStep.ENERGY_TWEAK:
            return 'Fine-tune the overall energy and dynamics of your complete track.';
        default:
            return 'Follow the voice guidance to continue.';
    }
};
exports.getStepDescription = getStepDescription;
const getStepPrompts = (step) => {
    switch (step) {
        case conversation_1.TeachingStep.DRUMS:
            return [
                'High-energy electronic drums with punchy kicks',
                'Smooth, laid-back groove with subtle hi-hats',
            ];
        case conversation_1.TeachingStep.BASS:
            return [
                'Deep, rolling bassline that follows the kick pattern',
                'Melodic bass with subtle movement and character',
            ];
        case conversation_1.TeachingStep.MELODY:
            return [
                'Bright, uplifting lead melody with electronic sounds',
                'Atmospheric pads with gentle melodic movement',
            ];
        case conversation_1.TeachingStep.RISER:
            return [
                'Intense white noise riser building to the drop',
                'Subtle tension sweep that adds anticipation',
            ];
        case conversation_1.TeachingStep.ENERGY_TWEAK:
            return [
                'Increase overall intensity and add more percussion',
                'Make it smoother and more atmospheric',
            ];
        default:
            return ['Continue', 'Let me think about it'];
    }
};
exports.getStepPrompts = getStepPrompts;
const getEducationalTips = (step) => {
    switch (step) {
        case conversation_1.TeachingStep.DRUMS:
            return [
                'The kick drum provides the main pulse and should align with the BPM',
                'Hi-hats add texture and can create groove variations',
                'Snare drums typically hit on beats 2 and 4 in electronic music',
            ];
        case conversation_1.TeachingStep.BASS:
            return [
                'Bass frequencies occupy 60-250 Hz and provide the foundation',
                'The bass should complement the kick drum, not compete with it',
                'Sub-bass adds weight, while mid-bass adds punch and character',
            ];
        case conversation_1.TeachingStep.MELODY:
            return [
                'Melodies in electronic music often use scales like minor pentatonic',
                'Repetition with variation keeps melodies catchy but interesting',
                'Consider the frequency range - melodies usually sit above 200 Hz',
            ];
        case conversation_1.TeachingStep.RISER:
            return [
                'Risers create anticipation and energy before drops or new sections',
                'White noise sweeps are common, but filtered sounds work well too',
                'Timing is crucial - risers usually build over 8 or 16 bars',
            ];
        case conversation_1.TeachingStep.ENERGY_TWEAK:
            return [
                'Energy comes from dynamics, not just volume',
                'Consider adding or removing elements to create contrast',
                'Small changes in rhythm can make big differences in feel',
            ];
        default:
            return [];
    }
};
exports.getEducationalTips = getEducationalTips;
const createSpeechQueueItem = (text, options) => {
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
exports.createSpeechQueueItem = createSpeechQueueItem;
const shouldPreventBargeIn = (currentStep, isEducational) => {
    // Prevent barge-in during educational moments or critical teaching steps
    if (isEducational)
        return true;
    // Always prevent barge-in during the first explanation of each step
    return true;
};
exports.shouldPreventBargeIn = shouldPreventBargeIn;
const calculateStepProgress = (currentStep, completedActions) => {
    const steps = (0, exports.getTeachingStepOrder)();
    const currentIndex = steps.indexOf(currentStep);
    const totalSteps = steps.length;
    // Base progress on step completion
    const stepProgress = currentIndex / totalSteps;
    // Add progress within current step based on completed actions
    const actionsInStep = completedActions.filter(action => action.includes(currentStep.toLowerCase())).length;
    const maxActionsPerStep = 3; // Estimate
    const inStepProgress = Math.min(actionsInStep / maxActionsPerStep, 1) / totalSteps;
    return Math.min(stepProgress + inStepProgress, 1);
};
exports.calculateStepProgress = calculateStepProgress;
const generateConversationId = () => {
    return `conv-${Date.now()}-${Math.random().toString(36).substr(2, 12)}`;
};
exports.generateConversationId = generateConversationId;
const formatConversationDuration = (startTime, endTime) => {
    const duration = (endTime || Date.now()) - startTime;
    const minutes = Math.floor(duration / 60000);
    const seconds = Math.floor((duration % 60000) / 1000);
    if (minutes === 0) {
        return `${seconds}s`;
    }
    return `${minutes}m ${seconds}s`;
};
exports.formatConversationDuration = formatConversationDuration;
