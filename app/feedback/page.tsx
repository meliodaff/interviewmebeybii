'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { SessionFeedback } from '@/lib/types';
import { useSession } from '@/lib/session-context';
import { generateFeedback } from '@/lib/feedback-service';
import OverallMetrics from '@/components/OverallMetrics';
import QuestionFeedbackCard from '@/components/QuestionFeedback';

type FeedbackState =
  | { status: 'loading' }
  | { status: 'success'; feedback: SessionFeedback }
  | { status: 'error'; message: string };

export default function FeedbackPage() {
  const router = useRouter();
  const { state: session, setFeedbackReceived, setFeedbackError, startNewSession } = useSession();
  const [feedbackState, setFeedbackState] = useState<FeedbackState>({ status: 'loading' });

  const fetchFeedback = useCallback(async () => {
    // If we already have feedback in the session, use it directly
    if (session.feedback) {
      setFeedbackState({ status: 'success', feedback: session.feedback });
      return;
    }

    // Ensure we have responses and questions to generate feedback from
    if (!session.selectedCategory || session.responses.length === 0) {
      router.push('/');
      return;
    }

    setFeedbackState({ status: 'loading' });

    try {
      const feedback = await generateFeedback(
        session.selectedCategory.questions,
        session.responses
      );
      setFeedbackReceived(feedback);
      setFeedbackState({ status: 'success', feedback });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to generate feedback. Please try again.';
      setFeedbackError(message);
      setFeedbackState({ status: 'error', message });
    }
  }, [session.feedback, session.selectedCategory, session.responses, router, setFeedbackReceived, setFeedbackError]);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      // If we already have feedback in the session, use it directly
      if (session.feedback) {
        if (!cancelled) setFeedbackState({ status: 'success', feedback: session.feedback });
        return;
      }

      // Ensure we have responses and questions to generate feedback from
      if (!session.selectedCategory || session.responses.length === 0) {
        router.push('/');
        return;
      }

      if (!cancelled) setFeedbackState({ status: 'loading' });

      try {
        const feedback = await generateFeedback(
          session.selectedCategory.questions,
          session.responses
        );
        if (!cancelled) {
          setFeedbackReceived(feedback);
          setFeedbackState({ status: 'success', feedback });
        }
      } catch (error) {
        if (!cancelled) {
          const message =
            error instanceof Error ? error.message : 'Failed to generate feedback. Please try again.';
          setFeedbackError(message);
          setFeedbackState({ status: 'error', message });
        }
      }
    };

    run();

    return () => { cancelled = true; };
    // Only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRetry = useCallback(() => {
    // Responses are preserved in session context — retry without re-recording
    fetchFeedback();
  }, [fetchFeedback]);

  const handleStartNewSession = useCallback(() => {
    startNewSession();
    router.push('/');
  }, [startNewSession, router]);

  // Redirect if no session data
  if (
    session.phase === 'category-selection' &&
    !session.selectedCategory &&
    session.responses.length === 0
  ) {
    return null;
  }

  if (feedbackState.status === 'loading') {
    return (
      <main className="flex flex-1 items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div
            className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-500"
            role="status"
            aria-label="Loading"
          />
          <p className="text-sm font-medium text-gray-600 dark:text-zinc-400">
            Generating your feedback...
          </p>
        </div>
      </main>
    );
  }

  if (feedbackState.status === 'error') {
    return (
      <main className="flex flex-1 items-center justify-center">
        <div className="flex flex-col items-center gap-4 max-w-md text-center px-6">
          <span className="text-4xl" aria-hidden="true">⚠️</span>
          <h1 className="text-xl font-semibold text-gray-900 dark:text-zinc-50">
            Something went wrong
          </h1>
          <p className="text-sm text-gray-600 dark:text-zinc-400">
            {feedbackState.message}
          </p>
          <div className="flex gap-3 mt-2">
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-2 rounded-lg bg-gray-900 dark:bg-zinc-100 px-5 py-2.5 text-sm font-medium text-white dark:text-zinc-900 transition-colors hover:bg-gray-700 dark:hover:bg-zinc-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={handleStartNewSession}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 dark:border-zinc-600 px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-zinc-300 transition-colors hover:bg-gray-100 dark:hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
            >
              Start New Session
            </button>
          </div>
        </div>
      </main>
    );
  }

  const { feedback } = feedbackState;
  const questions = session.selectedCategory?.questions ?? [];

  return (
    <main className="flex flex-1 w-full max-w-3xl flex-col items-center mx-auto px-6 py-12 gap-8">
      <div className="w-full text-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-zinc-50 mb-1">
          Your Interview Feedback
        </h1>
        <p className="text-sm text-gray-500 dark:text-zinc-400">
          Here&apos;s how you performed across all questions
        </p>
      </div>

      <OverallMetrics
        relevanceScore={feedback.overallRelevanceScore}
        clarityScore={feedback.overallClarityScore}
      />

      <div className="w-full flex flex-col gap-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-zinc-50">
          Per-Question Feedback
        </h2>
        {feedback.questionFeedbacks.map((qf, index) => {
          const question = questions.find((q) => q.id === qf.questionId);
          return (
            <QuestionFeedbackCard
              key={qf.questionId}
              feedback={qf}
              questionText={question?.text ?? `Question ${index + 1}`}
              questionNumber={index + 1}
            />
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleStartNewSession}
        className="inline-flex items-center gap-2 rounded-lg bg-gray-900 dark:bg-zinc-100 px-6 py-3 text-sm font-medium text-white dark:text-zinc-900 transition-colors hover:bg-gray-700 dark:hover:bg-zinc-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
      >
        Start New Session
      </button>
    </main>
  );
}
