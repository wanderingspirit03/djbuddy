'use client';

import { useEffect } from 'react';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-red-800 to-red-900 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="mb-8">
          <div className="mx-auto w-24 h-24 bg-red-500 rounded-2xl flex items-center justify-center mb-6">
            <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white mb-4">
            Something went wrong
          </h1>
          <p className="text-red-200 mb-8">
            DJ Buddy encountered an unexpected error. Our AI music creation companion needs a moment to recover.
          </p>
        </div>

        <div className="space-y-4">
          <button
            onClick={reset}
            className="bg-white hover:bg-gray-100 text-red-900 font-bold py-3 px-6 rounded-xl transition-colors duration-200 w-full"
          >
            Try Again
          </button>

          <button
            onClick={() => window.location.href = '/'}
            className="bg-red-700 hover:bg-red-600 text-white font-bold py-3 px-6 rounded-xl transition-colors duration-200 w-full"
          >
            Go Home
          </button>
        </div>

        {process.env.NODE_ENV === 'development' && (
          <details className="mt-8 text-left">
            <summary className="text-red-300 cursor-pointer hover:text-red-200">
              Error Details (Development Only)
            </summary>
            <pre className="mt-4 p-4 bg-red-950 rounded-lg text-red-200 text-xs overflow-auto">
              {error.message}
              {error.stack && (
                <>
                  {'\n\n'}
                  {error.stack}
                </>
              )}
            </pre>
          </details>
        )}
      </div>
    </div>
  );
}