'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/session-context';
import { useSpeechRecognition } from '@/lib/speech-recognition';
import QuestionDisplay from '@/components/QuestionDisplay';
import ProgressIndicator from '@/components/ProgressIndicator';
import TranscriptionDisplay from '@/components/TranscriptionDisplay';
import RecordingControls from '@/components/RecordingControls';

export default function InterviewPage() {
  const router = useRouter();
  const { state, submitResponse, advanceQuestion } = useSession();
  const [emptyWarning, setEmptyWarning] = useState(false);

  const {
    isListening,
    isSupported,
    interimTranscript,
    finalTranscript,
    error: speechError,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition();

  // Redirect to home if no category is selected
  useEffect(() => {
    if (state.phase === 'category-selection' || !state.selectedCategory) {
      router.push('/');
    }
  }, [state.phase, state.selectedCategory, router]);

  // Navigate to feedback page when generating-feedback phase is reached
  useEffect(() => {
    if (state.phase === 'generating-feedback' || state.phase === 'feedback-review') {
      router.push('/feedback');
    }
  }, [state.phase, router]);

  const handleSubmitAndAdvance = useCallback(() => {
    if (!state.selectedCategory) return;

    const currentQuestion = state.selectedCategory.questions[state.currentQuestionIndex];
    const transcription = finalTranscript.trim();

    // Prevent advancing with empty transcription
    if (!transcription) {
      setEmptyWarning(true);
      return;
    }

    setEmptyWarning(false);

    // Stop listening if still active
    if (isListening) {
      stopListening();
    }

    // Submit the response
    submitResponse({ questionId: currentQuestion.id, transcription });

    // Advance to next question (or trigger feedback generation)
    advanceQuestion();

    // Reset transcript for the next question
    resetTranscript();
  }, [
    state.selectedCategory,
    state.currentQuestionIndex,
    finalTranscript,
    isListening,
    stopListening,
    submitResponse,
    advanceQuestion,
    resetTranscript,
  ]);

  // Show nothing while redirecting
  if (state.phase === 'category-selection' || !state.selectedCategory) {
    return null;
  }

  const currentQuestion = state.selectedCategory.questions[state.currentQuestionIndex];
  const totalQuestions = state.selectedCategory.questions.length;
  const isLastQuestion = state.currentQuestionIndex === totalQuestions - 1;

  return (
    <main className="flex flex-1 w-full max-w-3xl flex-col items-center mx-auto px-6 py-12 gap-8">
      <div className="w-full text-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-zinc-50 mb-1">
          {state.selectedCategory.name} Interview
        </h1>
        <p className="text-sm text-gray-500 dark:text-zinc-400">
          Answer each question by speaking your response
        </p>
      </div>

      <ProgressIndicator
        current={state.currentQuestionIndex + 1}
        total={totalQuestions}
      />

      <QuestionDisplay questionText={currentQuestion.text} />

      <TranscriptionDisplay
        finalTranscript={finalTranscript}
        interimTranscript={interimTranscript}
        isListening={isListening}
      />

      <RecordingControls
        isListening={isListening}
        isSupported={isSupported}
        error={speechError}
        onStart={startListening}
        onStop={stopListening}
      />

      {emptyWarning && (
        <p className="text-sm text-amber-600 dark:text-amber-400 font-medium" role="alert">
          Please record a response before continuing.
        </p>
      )}

      <button
        type="button"
        onClick={handleSubmitAndAdvance}
        disabled={isListening}
        className="inline-flex items-center gap-2 rounded-lg bg-gray-900 dark:bg-zinc-100 px-6 py-3 text-sm font-medium text-white dark:text-zinc-900 transition-colors hover:bg-gray-700 dark:hover:bg-zinc-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLastQuestion ? 'Finish & Get Feedback' : 'Next Question'}
        <span aria-hidden="true">→</span>
      </button>
    </main>
  );
}
