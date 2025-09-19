import { useState, useCallback } from 'react';
import {
  ConversationStatus,
  TeachingStep,
} from '@djbuddy/shared';
import {
  getStepDisplayName,
  getStepPrompts,
} from '@/lib/ui-utils';

interface ConversationInterfaceProps {
  status: ConversationStatus;
  isSpeaking: boolean;
  isListening: boolean;
  canSpeak: boolean;
  hasQueuedSpeech: boolean;
  onMessage: (message: string) => void;
  currentStep: TeachingStep;
  nextPrompts?: string[];
  beginnerMode: boolean;
}

export function ConversationInterface({
  status,
  isSpeaking,
  isListening,
  canSpeak,
  hasQueuedSpeech,
  onMessage,
  currentStep,
  nextPrompts,
  beginnerMode,
}: ConversationInterfaceProps) {
  const [inputMessage, setInputMessage] = useState('');

  const stepPrompts = getStepPrompts(currentStep);
  const displayPrompts = nextPrompts || stepPrompts;

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (inputMessage.trim() && canSpeak) {
        onMessage(inputMessage.trim());
        setInputMessage('');
      }
    },
    [inputMessage, canSpeak, onMessage]
  );

  const handlePromptClick = useCallback(
    (prompt: string) => {
      if (canSpeak) {
        onMessage(prompt);
      }
    },
    [canSpeak, onMessage]
  );

  const getStatusIcon = () => {
    if (isSpeaking) {
      return (
        <div className="flex items-center space-x-2 text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
          <svg className="w-4 h-4 animate-spin" fill="currentColor" viewBox="0 0 20 20">
            <path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" />
          </svg>
          <span className="text-sm font-medium">AI is speaking...</span>
        </div>
      );
    }

    if (isListening) {
      return (
        <div className="flex items-center space-x-2 text-green-600 bg-green-50 px-3 py-1 rounded-full">
          <div className="flex space-x-1">
            <div className="w-1 h-4 bg-green-600 rounded-full animate-pulse"></div>
            <div className="w-1 h-4 bg-green-600 rounded-full animate-pulse delay-75"></div>
            <div className="w-1 h-4 bg-green-600 rounded-full animate-pulse delay-150"></div>
          </div>
          <span className="text-sm font-medium">Listening...</span>
        </div>
      );
    }

    if (hasQueuedSpeech) {
      return (
        <div className="flex items-center space-x-2 text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
          <svg className="w-4 h-4 animate-bounce" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 2L3 14h14l-7-12z" />
          </svg>
          <span className="text-sm font-medium">Speech queued...</span>
        </div>
      );
    }

    if (canSpeak) {
      return (
        <div className="flex items-center space-x-2 text-green-600 bg-green-50 px-3 py-1 rounded-full">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span className="text-sm font-medium">Ready</span>
        </div>
      );
    }

    return (
      <div className="flex items-center space-x-2 text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
        <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
        <span className="text-sm font-medium">Disconnected</span>
      </div>
    );
  };

  const renderBargeInPrevention = () => {
    if (!isSpeaking || !beginnerMode) return null;

    return (
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
        <div className="flex items-center space-x-2">
          <div className="animate-pulse w-4 h-4 bg-blue-500 rounded-full"></div>
          <span className="text-blue-700 font-medium">Teaching in progress...</span>
        </div>
        <p className="text-blue-600 text-sm mt-2">
          I'm explaining an important concept. Please wait for me to finish before responding.
        </p>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {getStepDisplayName(currentStep)}
          </h3>
          <p className="text-sm text-gray-600">
            Work with your AI teacher to create this element
          </p>
        </div>
        {getStatusIcon()}
      </div>

      {beginnerMode && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-blue-800 font-medium">Beginner Mode Active</p>
              <p className="text-sm text-blue-700 mt-1">
                Choose from the suggested options below, or describe exactly what you want in your own words.
              </p>
            </div>
          </div>
        </div>
      )}

      {renderBargeInPrevention()}

      {/* Quick Prompt Options */}
      {displayPrompts.length >= 2 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h4 className="text-base font-semibold text-gray-900 mb-4 flex items-center">
            <svg className="w-5 h-5 text-blue-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M9.243 3.03a1 1 0 01.727 1.213L9.53 6h2.94l.56-2.243a1 1 0 111.94.486L14.53 6H17a1 1 0 110 2h-2.97l-1 4H15a1 1 0 110 2h-2.47l-.56 2.242a1 1 0 11-1.94-.485L10.47 14H7.53l-.56 2.242a1 1 0 11-1.94-.485L5.47 14H3a1 1 0 110-2h2.97l1-4H5a1 1 0 110-2h2.47l.56-2.243a1 1 0 011.213-.727zM9.03 8l-1 4h2.94l1-4H9.03z" clipRule="evenodd" />
            </svg>
            Quick Options
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {displayPrompts.slice(0, 2).map((prompt: string, index: number) => (
              <button
                key={index}
                onClick={() => handlePromptClick(prompt)}
                disabled={!canSpeak || isSpeaking}
                className={`
                  group p-4 text-left rounded-xl border-2 transition-all duration-200
                  ${
                    canSpeak && !isSpeaking
                      ? 'border-gray-200 hover:border-blue-300 hover:bg-blue-50 cursor-pointer hover:shadow-sm'
                      : 'border-gray-100 bg-gray-50 cursor-not-allowed opacity-50'
                  }
                `}
              >
                <div className="flex items-start space-x-3">
                  <div
                    className={`
                      w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold transition-colors
                      ${
                        canSpeak && !isSpeaking
                          ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white group-hover:from-blue-600 group-hover:to-blue-700'
                          : 'bg-gray-200 text-gray-400'
                      }
                    `}
                  >
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <span className="text-sm text-gray-700 leading-relaxed">{prompt}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Custom Message Input */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="mb-4">
          <label htmlFor="message" className="block text-base font-semibold text-gray-900 mb-2 flex items-center">
            <svg className="w-5 h-5 text-green-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
            </svg>
            Custom Message
          </label>
          <p className="text-sm text-gray-600">
            Describe exactly what you want in your own words
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              id="message"
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder={
                canSpeak
                  ? "I want drums that are energetic and punchy..."
                  : isSpeaking
                  ? "AI is currently speaking..."
                  : "Waiting for connection..."
              }
              disabled={!canSpeak || isSpeaking}
              className={`
                w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all
                ${
                  canSpeak && !isSpeaking
                    ? 'border-gray-300 bg-white shadow-sm'
                    : 'border-gray-200 bg-gray-50 cursor-not-allowed'
                }
              `}
            />
            <button
              type="submit"
              disabled={!canSpeak || !inputMessage.trim() || isSpeaking}
              className={`
                absolute right-2 top-1/2 transform -translate-y-1/2 px-4 py-1.5 rounded-lg font-medium transition-all duration-200
                ${
                  canSpeak && inputMessage.trim() && !isSpeaking
                    ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }
              `}
            >
              Send
            </button>
          </div>
        </form>

        {/* Voice Input Section */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Voice Input</span>
            {isListening && (
              <div className="flex items-center space-x-2 text-green-600">
                <div className="flex space-x-1">
                  <div className="w-1 h-3 bg-green-600 rounded-full animate-pulse"></div>
                  <div className="w-1 h-3 bg-green-600 rounded-full animate-pulse delay-75"></div>
                  <div className="w-1 h-3 bg-green-600 rounded-full animate-pulse delay-150"></div>
                </div>
                <span className="text-sm">Listening...</span>
              </div>
            )}
          </div>
          <button
            disabled={!canSpeak || isSpeaking}
            className={`
              mt-2 w-full flex items-center justify-center space-x-3 px-4 py-3 rounded-xl border-2 border-dashed transition-all duration-200
              ${
                canSpeak && !isSpeaking
                  ? 'border-gray-300 hover:border-blue-300 hover:bg-blue-50 text-gray-700 hover:text-blue-700'
                  : 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-50 text-gray-400'
              }
            `}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
              />
            </svg>
            <span className="text-sm font-medium">
              {isListening ? 'Listening for your voice...' : 'Click to use voice input'}
            </span>
          </button>
        </div>
      </div>

      {/* Help Text */}
      {beginnerMode && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <svg className="w-4 h-4 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-amber-800 font-medium">Pro Tip</p>
              <p className="text-sm text-amber-700 mt-1">
                The more specific you are, the better I can help! Try describing the mood, energy level, or reference sounds you like.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}