'use client';

import { QuestionFeedback as QuestionFeedbackType } from '@/lib/types';
import ScoreIndicator from './ScoreIndicator';

interface QuestionFeedbackProps {
  feedback: QuestionFeedbackType;
  questionText: string;
  questionNumber: number;
}

export default function QuestionFeedbackCard({
  feedback,
  questionText,
  questionNumber,
}: QuestionFeedbackProps) {
  return (
    <div className="w-full rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-6 shadow-sm">
      <div className="mb-4">
        <span className="text-xs font-medium text-gray-500 dark:text-zinc-400 uppercase tracking-wide">
          Question {questionNumber}
        </span>
        <p className="mt-1 text-base font-medium text-gray-900 dark:text-zinc-50">
          {questionText}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <ScoreIndicator score={feedback.relevanceScore} label="Relevance" />
        <ScoreIndicator score={feedback.clarityScore} label="Clarity" />
      </div>

      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1">
          Summary
        </h4>
        <p className="text-sm text-gray-600 dark:text-zinc-400 leading-relaxed">
          {feedback.summary}
        </p>
      </div>

      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 dark:text-zinc-300 mb-2">
          Strengths
        </h4>
        <ul className="list-disc list-inside space-y-1">
          {feedback.strengths.map((strength, index) => (
            <li
              key={index}
              className="text-sm text-gray-600 dark:text-zinc-400"
            >
              {strength}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h4 className="text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1">
          Area to Improve
        </h4>
        <p className="text-sm text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 rounded-md px-3 py-2">
          {feedback.improvementArea}
        </p>
      </div>
    </div>
  );
}
