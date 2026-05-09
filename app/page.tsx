'use client';

import { useRouter } from 'next/navigation';
import { categories } from '@/lib/questions';
import { Category } from '@/lib/types';
import { useSession } from '@/lib/session-context';
import CategoryCard from '@/components/CategoryCard';

export default function Home() {
  const router = useRouter();
  const { selectCategory } = useSession();

  function handleSelectCategory(category: Category) {
    selectCategory(category);
    router.push('/interview');
  }

  return (
    <main className="flex flex-1 w-full max-w-4xl flex-col items-center mx-auto px-6 py-16">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-zinc-50 mb-3">
          AI Interview Prep
        </h1>
        <p className="text-lg text-gray-600 dark:text-zinc-400 max-w-md mx-auto">
          Choose a category to start practicing your interview skills with AI-powered feedback.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 w-full sm:grid-cols-3">
        {categories.map((category) => (
          <CategoryCard
            key={category.id}
            category={category}
            onSelect={handleSelectCategory}
          />
        ))}
      </div>
    </main>
  );
}
