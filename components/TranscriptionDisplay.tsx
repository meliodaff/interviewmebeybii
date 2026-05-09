'use client';

interface TranscriptionDisplayProps {
  finalTranscript: string;
  interimTranscript: string;
  isListening: boolean;
}

export default function TranscriptionDisplay({
  finalTranscript,
  interimTranscript,
  isListening,
}: TranscriptionDisplayProps) {
  const hasContent = finalTranscript || interimTranscript;

  return (
    <div className="w-full rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 p-6 min-h-[120px]">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-sm font-medium text-gray-600 dark:text-zinc-400">
          Your Response
        </span>
        {isListening && (
          <span className="inline-flex items-center gap-1 text-xs text-red-600 dark:text-red-400 font-medium">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" aria-hidden="true" />
            Listening...
          </span>
        )}
      </div>

      {hasContent ? (
        <p className="text-base leading-relaxed">
          <span className="text-gray-900 dark:text-zinc-100">{finalTranscript}</span>
          {interimTranscript && (
            <span className="text-gray-400 dark:text-zinc-500 italic">
              {finalTranscript ? ' ' : ''}{interimTranscript}
            </span>
          )}
        </p>
      ) : (
        <p className="text-sm text-gray-400 dark:text-zinc-500 italic">
          {isListening
            ? 'Start speaking — your words will appear here...'
            : 'Click the microphone button to start recording your answer.'}
        </p>
      )}
    </div>
  );
}
