'use client';

import { useState, useEffect } from 'react';
import { useConversation } from '../hooks/useConversation';
import { ConversationInterface } from '../components/ConversationInterface';
// import { MusicCreationStudio } from '../components/MusicCreationStudio'; // Temporarily disabled
import { TeachingProgress } from '../components/TeachingProgress';
import { BeginnerModeToggle } from '../components/BeginnerModeToggle';
import { DeviceSelector } from '../components/DeviceSelector';
import {
  ConversationStatus,
  TeachingStep,
  ConversationSessionConfig,
} from '@djbuddy/shared';

export default function HomePage() {
  const [beginnerMode, setBeginnerMode] = useState(true);
  const [currentBar, setCurrentBar] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydration guard to prevent SSR/client mismatch
  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const conversationConfig: ConversationSessionConfig = {
    enableWebRTC: true,
    enableBeginnerMode: beginnerMode,
    enableBargeInPrevention: true,
    teachingMode: true,
  };

  const conversation = useConversation({
    config: conversationConfig,
    onStatusChange: (status) => {
      if (typeof window !== 'undefined') {
        console.log('Conversation status changed:', status);
      }
    },
    onMessage: (message, isUser) => {
      if (typeof window !== 'undefined') {
        console.log(`${isUser ? 'User' : 'Agent'}: ${message}`);
      }
    },
    onError: (error) => {
      if (typeof window !== 'undefined') {
        console.error('Conversation error:', error);
      }
    },
    onTeachingStepChange: (step) => {
      if (typeof window !== 'undefined') {
        console.log('Teaching step changed:', step);
      }
    },
  });

  // Process speech queue when audio bar changes
  useEffect(() => {
    conversation.processSpeechQueue(currentBar, isPlaying);
  }, [currentBar, isPlaying, conversation]);

  const handleStartSession = async () => {
    try {
      // Check microphone permission first
      const hasMicPermission = await conversation.checkMicrophonePermission();
      if (!hasMicPermission) {
        alert('Microphone permission is required for voice interaction. Please enable it and try again.');
        return;
      }

      await conversation.startConversation('DJ Student');
    } catch (error) {
      console.error('Failed to start conversation:', error);
    }
  };

  const handleEndSession = async () => {
    await conversation.endConversation();
  };

  const handleUserMessage = (message: string) => {
    conversation.sendMessage(message);
  };

  const handleBarChange = (bar: number) => {
    setCurrentBar(bar);
  };

  const handlePlayStateChange = (playing: boolean) => {
    setIsPlaying(playing);
  };

  const renderWelcomeScreen = () => {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 25px 25px, white 2px, transparent 0)`,
            backgroundSize: '50px 50px'
          }} />
        </div>

        {/* Main Content */}
        <div className="relative z-10 flex items-center justify-center min-h-screen px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            {/* Logo/Icon */}
            <div className="mb-8">
              <div className="mx-auto w-24 h-24 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-2xl flex items-center justify-center mb-6">
                <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.369 4.369 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
                </svg>
              </div>
              <h1 className="text-5xl sm:text-6xl font-bold text-white mb-4">
                DJ Buddy
              </h1>
              <p className="text-xl sm:text-2xl text-blue-200 font-light">
                Your AI Music Creation Companion
              </p>
            </div>

            {/* Features */}
            <div className="mb-12">
              <p className="text-lg text-gray-300 mb-8 max-w-2xl mx-auto">
                Create professional electronic music tracks with AI guidance. From beats to melodies,
                I'll teach you step-by-step while we build your track together.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-6 border border-white border-opacity-20">
                  <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mb-4 mx-auto">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-white font-semibold mb-2">Real AI Generation</h3>
                  <p className="text-gray-300 text-sm">Create actual music tracks using advanced AI models</p>
                </div>

                <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-6 border border-white border-opacity-20">
                  <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center mb-4 mx-auto">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M7 4V2a1 1 0 011-1h4a1 1 0 011 1v2h4a1 1 0 110 2h-1v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6H3a1 1 0 010-2h4zM9 6v8a1 1 0 002 0V6H9z" />
                    </svg>
                  </div>
                  <h3 className="text-white font-semibold mb-2">Voice Guidance</h3>
                  <p className="text-gray-300 text-sm">Talk with your AI teacher using natural conversation</p>
                </div>

                <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-6 border border-white border-opacity-20">
                  <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center mb-4 mx-auto">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                      <path fillRule="evenodd" d="M4 5a2 2 0 012-2v1a1 1 0 102 0V3h4v1a1 1 0 102 0V3a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm8 8v2h1a1 1 0 100-2h-1zm-6 0a1 1 0 100 2h1v-2H6z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <h3 className="text-white font-semibold mb-2">Professional Mixer</h3>
                  <p className="text-gray-300 text-sm">Mix and master your tracks with real audio controls</p>
                </div>
              </div>
            </div>

            {/* Status and Action */}
            {conversation.status === ConversationStatus.CONNECTING ? (
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400 mx-auto mb-4"></div>
                <p className="text-blue-200">Connecting to your AI music teacher...</p>
              </div>
            ) : conversation.status === ConversationStatus.ERROR ? (
              <div className="text-center">
                <div className="bg-red-500 bg-opacity-20 border border-red-500 border-opacity-50 text-red-200 px-6 py-4 rounded-lg mb-6 max-w-md mx-auto">
                  <strong className="font-bold">Connection Error:</strong>
                  <span className="block mt-1">{conversation.error}</span>
                </div>
                <button
                  onClick={handleStartSession}
                  className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold py-4 px-8 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg"
                >
                  Try Again
                </button>
              </div>
            ) : (
              <div className="text-center">
                <button
                  onClick={handleStartSession}
                  disabled={conversation.isConnecting}
                  className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 disabled:from-gray-500 disabled:to-gray-600 text-white font-bold py-4 px-8 rounded-xl transition-all duration-200 transform hover:scale-105 disabled:hover:scale-100 shadow-lg text-lg"
                >
                  {conversation.isConnecting ? 'Connecting...' : 'Start Creating Music'}
                </button>

                <p className="text-gray-400 text-sm mt-4">
                  Microphone access required for voice interaction
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Prevent hydration mismatch by not rendering until hydrated
  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
      </div>
    );
  }

  return (
    <div suppressHydrationWarning>
      {!conversation.isConnected ? (
        // Welcome Screen - Full screen with beautiful design
        renderWelcomeScreen()
      ) : (
        // Main Application - Modern, clean interface
        <div className="min-h-screen bg-gray-50">
          {/* Header */}
          <header className="bg-white shadow-sm border-b sticky top-0 z-40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                <div className="flex items-center space-x-4">
                  <div className="w-8 h-8 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.369 4.369 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
                    </svg>
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-gray-900">DJ Buddy</h1>
                    <span className="text-xs text-gray-500">AI Music Teacher</span>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <BeginnerModeToggle
                    enabled={beginnerMode}
                    onChange={setBeginnerMode}
                  />

                  <button
                    onClick={() => setShowSettings(!showSettings)}
                    className="text-gray-600 hover:text-gray-900 transition-colors p-2 rounded-lg hover:bg-gray-100"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                    </svg>
                  </button>

                  <button
                    onClick={handleEndSession}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium"
                  >
                    End Session
                  </button>
                </div>
              </div>
            </div>
          </header>

          {/* Settings Panel */}
          {showSettings && (
            <div className="bg-white border-b p-4 shadow-sm">
              <div className="max-w-7xl mx-auto">
                <h3 className="text-lg font-medium mb-4">Settings</h3>
                <DeviceSelector devices={conversation.availableDevices} />
              </div>
            </div>
          )}

          {/* Main Content */}
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
              {/* Teaching Progress Sidebar */}
              <div className="xl:col-span-1">
                <div className="sticky top-24">
                  <TeachingProgress
                    currentStep={conversation.teachingContext.currentStep}
                    stepProgress={conversation.teachingContext.stepProgress}
                    beginnerMode={beginnerMode}
                    educationalTips={conversation.teachingContext.educationalTips}
                  />
                </div>
              </div>

              {/* Music Creation Studio - Temporarily disabled for testing */}
              <div className="xl:col-span-3">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Music Studio</h2>
                  <div className="text-center py-12">
                    <div className="text-gray-500">
                      <svg className="w-16 h-16 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.369 4.369 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
                      </svg>
                      <p className="text-lg font-medium">Music Studio Loading...</p>
                      <p className="text-sm">Start a conversation to begin creating music</p>
                    </div>
                    <div className="mt-4 text-sm text-gray-400">
                      Bar: {currentBar} | Playing: {isPlaying ? 'Yes' : 'No'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Conversation Interface */}
              <div className="xl:col-span-4 mt-8">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-4">
                    <h2 className="text-lg font-semibold text-white">Voice Conversation</h2>
                    <p className="text-cyan-100 text-sm">Talk with your AI music teacher</p>
                  </div>
                  <div className="p-6">
                    <ConversationInterface
                      status={conversation.status}
                      isSpeaking={conversation.isSpeaking}
                      isListening={conversation.isListening}
                      canSpeak={conversation.canSpeak}
                      hasQueuedSpeech={conversation.hasQueuedSpeech}
                      onMessage={handleUserMessage}
                      currentStep={conversation.teachingContext.currentStep}
                      nextPrompts={conversation.teachingContext.nextPrompts}
                      beginnerMode={beginnerMode}
                    />
                  </div>
                </div>
              </div>
            </div>
          </main>

          {/* Footer */}
          <footer className="bg-white border-t mt-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="text-center text-gray-500">
                <p className="text-sm">&copy; 2024 DJ Buddy. AI-powered music creation companion.</p>
                {process.env.NODE_ENV === 'development' && (
                  <p className="text-xs mt-2 font-mono">
                    Status: {conversation.status} | Bar: {currentBar} | Speech Queue: {conversation.speechQueue.length}
                  </p>
                )}
              </div>
            </div>
          </footer>
        </div>
      )}
    </div>
  );
}