'use client';

import ScoreIndicator from './ScoreIndicator';

interface OverallMetricsProps {
  relevanceScore: number;
  clarityScore: number;
}

export default function OverallMetrics({ relevanceScore, clarityScore }: OverallMetricsProps) {
  return (
    <div className="w-full rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-zinc-50 mb-4">
        Overall Performance
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <ScoreIndicator score={relevanceScore} label="Relevance" />
        <ScoreIndicator score={clarityScore} label="Clarity" />
      </div>
    </div>
  );
}
