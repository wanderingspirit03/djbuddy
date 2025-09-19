import { useState, useCallback, useEffect, useRef } from 'react';
import { useConversation as useElevenLabsConversation } from '@elevenlabs/react';
import {
  ConversationStatus,
  ConversationEvent,
  ConversationSessionConfig,
  AudioDevice,
  TeachingStep,
  TeachingContext,
  SpeechQueueItem,
} from '@djbuddy/shared';
import {
  createSpeechQueueItem,
  generateConversationId,
} from '@/lib/ui-utils';

interface ConversationState {
  status: ConversationStatus;
  conversationId?: string;
  isConnecting: boolean;
  isConnected: boolean;
  isSpeaking: boolean;
  isListening: boolean;
  error?: string;
  agentInfo?: any;
  deviceInfo?: {
    supportedFormats: string[];
    webRTCSupported: boolean;
    microphonePermission: boolean;
  };
}

interface UseConversationOptions {
  config?: ConversationSessionConfig;
  onStatusChange?: (status: ConversationStatus) => void;
  onMessage?: (message: string, isUser: boolean) => void;
  onError?: (error: string) => void;
  onTeachingStepChange?: (step: TeachingStep) => void;
}

export function useConversation(options: UseConversationOptions = {}) {
  const [state, setState] = useState<ConversationState>({
    status: ConversationStatus.IDLE,
    isConnecting: false,
    isConnected: false,
    isSpeaking: false,
    isListening: false,
  });

  const [teachingContext, setTeachingContext] = useState<TeachingContext>({
    currentStep: TeachingStep.DRUMS,
    stepProgress: 0,
    userChoices: {},
    nextPrompts: [],
    educationalTips: [],
  });

  const [speechQueue, setSpeechQueue] = useState<SpeechQueueItem[]>([]);
  const [availableDevices, setAvailableDevices] = useState<AudioDevice[]>([]);

  const conversationRef = useRef<any | null>(null);
  const currentBarRef = useRef<number>(0);
  const isPlayingRef = useRef<boolean>(false);

  // Initialize ElevenLabs conversation with proper error handling (client-side only)
  const conversation = useElevenLabsConversation({
    onConnect: () => {
      console.log('🔗 Conversation connected');
      setState(prev => ({
        ...prev,
        status: ConversationStatus.CONNECTED,
        isConnecting: false,
        isConnected: true,
        error: undefined,
      }));
      options.onStatusChange?.(ConversationStatus.CONNECTED);

      // Start with first teaching step
      setTeachingContext(prev => ({
        ...prev,
        currentStep: TeachingStep.DRUMS,
        stepProgress: 0,
      }));
    },
    onDisconnect: () => {
      console.log('🔌 Conversation disconnected');
      setState(prev => ({
        ...prev,
        status: ConversationStatus.DISCONNECTED,
        isConnected: false,
        isSpeaking: false,
        isListening: false,
      }));
      options.onStatusChange?.(ConversationStatus.DISCONNECTED);
    },
    onMessage: (message) => {
      console.log('💬 Message received:', message);
      // Handle message from agent - new SDK format
      if (message.source === 'ai') {
        options.onMessage?.(message.message, false);
      } else if (message.source === 'user') {
        options.onMessage?.(message.message, true);
      }
    },
    onError: (error: any) => {
      console.error('❌ Conversation error:', error);
      const errorMessage = typeof error === 'string' ? error : (error?.message || (typeof error?.toString === 'function' ? error.toString() : 'Conversation error occurred'));
      setState(prev => ({
        ...prev,
        status: ConversationStatus.ERROR,
        error: errorMessage,
        isConnecting: false,
        isConnected: false,
      }));
      options.onError?.(errorMessage);
    },
  });

  // Start conversation session
  const startConversation = useCallback(async (participantName?: string) => {
    try {
      setState(prev => ({
        ...prev,
        status: ConversationStatus.CONNECTING,
        isConnecting: true,
        error: undefined,
      }));

      // Request microphone permission first (client-side only)
      if (typeof window === 'undefined' || !navigator?.mediaDevices) {
        throw new Error('Audio not supported in this environment');
      }
      await navigator.mediaDevices.getUserMedia({ audio: true });

      // Use the provided agent ID for public agents
      const agentId = 'agent_9001k5c7ty80e8482j6xd3swzf26'; // Your agent ID

      console.log('🎵 Starting conversation with agent:', agentId);

      // Start conversation with the new SDK API
      const conversationId = await conversation.startSession({
        agentId: agentId,
        connectionType: 'webrtc', // Use WebRTC for better performance
        user_id: participantName || 'DJ Student', // Optional field for tracking
      });

      setState(prev => ({
        ...prev,
        conversationId: conversationId,
      }));

      console.log('🎵 Conversation started with ID:', conversationId);

    } catch (error) {
      console.error('Failed to start conversation:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to start conversation';

      // Handle specific permission errors
      if (error instanceof Error && error.name === 'NotAllowedError') {
        setState(prev => ({
          ...prev,
          status: ConversationStatus.ERROR,
          error: 'Microphone permission denied. Please allow microphone access and try again.',
          isConnecting: false,
        }));
      } else {
        setState(prev => ({
          ...prev,
          status: ConversationStatus.ERROR,
          isConnecting: false,
          isConnected: false,
          error: errorMessage,
        }));
      }
      options.onError?.(errorMessage);
    }
  }, [options, conversation]);

  // End conversation session
  const endConversation = useCallback(async () => {
    try {
      // End the ElevenLabs conversation session
      await conversation.endSession();

      setState(prev => ({
        ...prev,
        status: ConversationStatus.DISCONNECTED,
        isConnected: false,
        isSpeaking: false,
        isListening: false,
        conversationId: undefined,
      }));

      // Clear speech queue
      setSpeechQueue([]);

      options.onStatusChange?.(ConversationStatus.DISCONNECTED);
    } catch (error) {
      console.error('Error ending conversation:', error);
    }
  }, [options, conversation]);

  // Queue speech for bar-synchronized delivery
  const queueSpeech = useCallback(
    (text: string, options?: Partial<SpeechQueueItem>) => {
      const speechItem = createSpeechQueueItem(text, {
        ...options,
        scheduledBar: options?.scheduledBar || currentBarRef.current + 1,
      });

      setSpeechQueue(prev => [...prev, speechItem]);
    },
    []
  );

  // Process speech queue based on audio bar timing
  const processSpeechQueue = useCallback(
    (currentBar: number, isPlaying: boolean) => {
      currentBarRef.current = currentBar;
      isPlayingRef.current = isPlaying;

      setSpeechQueue(prev => {
        const now = Date.now();
        const readyItems = prev.filter(item => {
          // Check if it's time to speak this item
          if (item.scheduledBar && currentBar >= item.scheduledBar) {
            return true;
          }
          if (item.afterAudioComplete && !isPlaying) {
            return true;
          }
          return false;
        });

        if (readyItems.length > 0) {
          const nextItem = readyItems[0];

          // Speak the text (placeholder for actual TTS)
          console.log(`🗣️ Speaking: ${nextItem.text}`);

          setState(prevState => ({
            ...prevState,
            isSpeaking: true,
          }));

          // Simulate speaking duration
          setTimeout(() => {
            setState(prevState => ({
              ...prevState,
              isSpeaking: false,
            }));
          }, nextItem.text.length * 50); // Rough estimate

          // Remove spoken item from queue
          return prev.filter(item => item.id !== nextItem.id);
        }

        return prev;
      });
    },
    []
  );

  // Advance to next teaching step
  const nextTeachingStep = useCallback(() => {
    const currentStepIndex = Object.values(TeachingStep).indexOf(teachingContext.currentStep);
    const nextStepIndex = currentStepIndex + 1;

    if (nextStepIndex < Object.values(TeachingStep).length) {
      const nextStep = Object.values(TeachingStep)[nextStepIndex];

      setTeachingContext(prev => ({
        ...prev,
        currentStep: nextStep,
        stepProgress: 0,
      }));

      options.onTeachingStepChange?.(nextStep);

      // Queue appropriate guidance for the new step
      switch (nextStep) {
        case TeachingStep.BASS:
          queueSpeech(
            "Great choice! Now let's add a bass line that complements your drums. Would you like a deep, rolling bassline or something more melodic?",
            { bargeInPrevention: true }
          );
          break;
        case TeachingStep.MELODY:
          queueSpeech(
            "Perfect! Time to create the main melody. This will be the hook that people remember. Would you like bright, uplifting sounds or something more atmospheric?",
            { bargeInPrevention: true }
          );
          break;
        case TeachingStep.RISER:
          queueSpeech(
            "Excellent! Now let's add some tension and buildup. This will make your track more exciting. Should we go for an intense riser or something more subtle?",
            { bargeInPrevention: true }
          );
          break;
        case TeachingStep.ENERGY_TWEAK:
          queueSpeech(
            "Almost there! Let's fine-tune the overall energy. Would you like to increase the intensity or keep it smooth and atmospheric?",
            { bargeInPrevention: true }
          );
          break;
      }
    }
  }, [teachingContext.currentStep, options, queueSpeech]);

  // Send message to agent
  const sendMessage = useCallback((message: string) => {
    // This would integrate with the ElevenLabs conversation API
    console.log(`📤 Sending message: ${message}`);
    options.onMessage?.(message, true);

    // Process user choice and advance if appropriate
    // This is simplified - in reality, the AI would decide when to advance
    setTimeout(() => {
      nextTeachingStep();
    }, 2000);
  }, [options, nextTeachingStep]);

  // Get available audio devices
  const getAudioDevices = useCallback(async () => {
    try {
      if (typeof window === 'undefined' || !navigator?.mediaDevices) {
        return [];
      }
      const devices = await navigator.mediaDevices.enumerateDevices();
      const audioDevices: AudioDevice[] = devices
        .filter(device => device.kind === 'audioinput' || device.kind === 'audiooutput')
        .map(device => ({
          deviceId: device.deviceId,
          label: device.label || `${device.kind} device`,
          kind: device.kind as 'audioinput' | 'audiooutput',
          isDefault: device.deviceId === 'default',
        }));

      setAvailableDevices(audioDevices);
      return audioDevices;
    } catch (error) {
      console.error('Error getting audio devices:', error);
      return [];
    }
  }, []);

  // Check microphone permission
  const checkMicrophonePermission = useCallback(async () => {
    try {
      if (typeof window === 'undefined' || !navigator?.mediaDevices) {
        return false;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      return true;
    } catch (error) {
      console.error('Microphone permission denied:', error);
      return false;
    }
  }, []);

  // Initialize devices on mount (client-side only)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      getAudioDevices();
    }
  }, [getAudioDevices]);

  // Sync ElevenLabs conversation state with our local state
  useEffect(() => {
    setState(prev => ({
      ...prev,
      isSpeaking: conversation.isSpeaking || false,
      isConnected: conversation.status === 'connected',
    }));
  }, [conversation.status, conversation.isSpeaking]);

  return {
    // State
    ...state,
    teachingContext,
    speechQueue,
    availableDevices,

    // ElevenLabs conversation state
    status: conversation.status === 'connected' ? ConversationStatus.CONNECTED :
            conversation.status === 'disconnected' ? ConversationStatus.DISCONNECTED :
            state.status,
    isSpeaking: conversation.isSpeaking || state.isSpeaking,
    isConnected: conversation.status === 'connected',

    // Actions
    startConversation,
    endConversation,
    sendMessage,
    queueSpeech,
    processSpeechQueue,
    nextTeachingStep,
    getAudioDevices,
    checkMicrophonePermission,

    // Volume control from new SDK
    setVolume: conversation.setVolume,

    // Helpers
    isIdle: conversation.status === 'disconnected' && state.status === ConversationStatus.IDLE,
    canSpeak: conversation.status === 'connected' && !conversation.isSpeaking,
    hasQueuedSpeech: speechQueue.length > 0,
  };
}