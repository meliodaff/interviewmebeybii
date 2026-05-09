'use client';

interface QuestionDisplayProps {
  questionText: string;
}

export default function QuestionDisplay({ questionText }: QuestionDisplayProps) {
  return (
    <div className="w-full rounded-xl bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 p-8 shadow-sm">
      <p className="text-xl font-medium text-gray-900 dark:text-zinc-50 leading-relaxed">
        {questionText}
      </p>
    </div>
  );
}
