'use client';

import { SpeechError } from '@/lib/types';

interface RecordingControlsProps {
  isListening: boolean;
  isSupported: boolean;
  error: SpeechError | null;
  onStart: () => void;
  onStop: () => void;
}

function getErrorMessage(error: SpeechError): string {
  switch (error) {
    case 'not-allowed':
      return 'Microphone access is required. Please allow microphone access in your browser settings.';
    case 'no-speech':
      return 'No speech detected. Please try again.';
    case 'network':
      return 'A network error occurred. Please check your connection and try again.';
    case 'unsupported':
      return 'Your browser doesn\u2019t support speech recognition. Please use Chrome, Edge, or Safari.';
  }
}

export default function RecordingControls({
  isListening,
  isSupported,
  error,
  onStart,
  onStop,
}: RecordingControlsProps) {
  if (!isSupported) {
    return (
      <div className="w-full rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950 p-4">
        <p className="text-sm text-amber-800 dark:text-amber-200">
          Your browser doesn&apos;t support speech recognition. Please use Chrome, Edge, or Safari.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={isListening ? onStop : onStart}
        className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 ${
          isListening
            ? 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500'
            : 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500'
        }`}
        aria-label={isListening ? 'Stop recording' : 'Start recording'}
      >
        {isListening ? (
          <>
            <StopIcon />
            Stop Recording
          </>
        ) : (
          <>
            <MicIcon />
            Start Recording
          </>
        )}
      </button>

      {error && (
        <div className="w-full rounded-lg border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950 p-3">
          <p className="text-sm text-red-700 dark:text-red-300">{getErrorMessage(error)}</p>
        </div>
      )}
    </div>
  );
}

function MicIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M8.25 4.5a3.75 3.75 0 117.5 0v8.25a3.75 3.75 0 11-7.5 0V4.5z" />
      <path d="M6 10.5a.75.75 0 01.75.75v1.5a5.25 5.25 0 1010.5 0v-1.5a.75.75 0 011.5 0v1.5a6.751 6.751 0 01-6 6.709v2.291h3a.75.75 0 010 1.5h-7.5a.75.75 0 010-1.5h3v-2.291a6.751 6.751 0 01-6-6.709v-1.5A.75.75 0 016 10.5z" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M4.5 7.5a3 3 0 013-3h9a3 3 0 013 3v9a3 3 0 01-3 3h-9a3 3 0 01-3-3v-9z"
        clipRule="evenodd"
      />
    </svg>
  );
}
