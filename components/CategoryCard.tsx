'use client';

import { Category } from '@/lib/types';

interface CategoryCardProps {
  category: Category;
  onSelect: (category: Category) => void;
}

const categoryStyles: Record<Category['name'], { border: string; bg: string; hover: string; icon: string }> = {
  Behavioral: {
    border: 'border-blue-200',
    bg: 'bg-blue-50',
    hover: 'hover:border-blue-400 hover:shadow-blue-100',
    icon: '💬',
  },
  Technical: {
    border: 'border-purple-200',
    bg: 'bg-purple-50',
    hover: 'hover:border-purple-400 hover:shadow-purple-100',
    icon: '⚙️',
  },
  Situational: {
    border: 'border-amber-200',
    bg: 'bg-amber-50',
    hover: 'hover:border-amber-400 hover:shadow-amber-100',
    icon: '🎯',
  },
};

export default function CategoryCard({ category, onSelect }: CategoryCardProps) {
  const styles = categoryStyles[category.name];

  return (
    <button
      type="button"
      onClick={() => onSelect(category)}
      className={`flex flex-col items-start gap-3 rounded-xl border-2 ${styles.border} ${styles.bg} ${styles.hover} p-6 text-left shadow-sm transition-all hover:shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
      aria-label={`Select ${category.name} interview category`}
    >
      <span className="text-3xl" aria-hidden="true">
        {styles.icon}
      </span>
      <h2 className="text-xl font-semibold text-gray-900">{category.name}</h2>
      <p className="text-sm text-gray-600 leading-relaxed">{category.description}</p>
      <span className="mt-2 inline-flex items-center text-sm font-medium text-gray-700">
        Start practice →
      </span>
    </button>
  );
}
