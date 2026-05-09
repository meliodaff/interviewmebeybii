'use client';

interface ScoreIndicatorProps {
  score: number;
  label: string;
}

function getScoreColor(score: number): { bg: string; text: string; hex: string } {
  if (score < 4.0) {
    return { bg: 'bg-red-500', text: 'text-red-600 dark:text-red-400', hex: '#EF4444' };
  }
  if (score < 7.0) {
    return { bg: 'bg-amber-500', text: 'text-amber-600 dark:text-amber-400', hex: '#F59E0B' };
  }
  return { bg: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400', hex: '#10B981' };
}

function getScoreLabel(score: number): string {
  if (score < 4.0) return 'Needs Improvement';
  if (score < 7.0) return 'Developing';
  return 'Strong';
}

export default function ScoreIndicator({ score, label }: ScoreIndicatorProps) {
  const color = getScoreColor(score);
  const percentage = (score / 10) * 100;
  const scoreLabel = getScoreLabel(score);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700 dark:text-zinc-300">
          {label}
        </span>
        <span className={`text-sm font-semibold ${color.text}`}>
          {score.toFixed(1)} / 10
        </span>
      </div>
      <div
        className="h-2.5 w-full rounded-full bg-gray-200 dark:bg-zinc-700"
        role="progressbar"
        aria-valuenow={score}
        aria-valuemin={1}
        aria-valuemax={10}
        aria-label={`${label}: ${score.toFixed(1)} out of 10 - ${scoreLabel}`}
      >
        <div
          className={`h-2.5 rounded-full ${color.bg} transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className={`text-xs ${color.text}`}>{scoreLabel}</span>
    </div>
  );
}
