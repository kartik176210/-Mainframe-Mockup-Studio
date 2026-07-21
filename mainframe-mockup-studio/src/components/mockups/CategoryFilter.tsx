import { CATEGORY_LABELS, CATEGORY_ORDER } from '@/data/mockupCatalog';
import type { MockupCategory } from '@/types';
import { cn } from '@/lib/utils';

interface CategoryFilterProps {
  selected: MockupCategory | 'all';
  onSelect: (category: MockupCategory | 'all') => void;
}

export function CategoryFilter({ selected, onSelect }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onSelect('all')}
        className={cn(
          'rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
          selected === 'all'
            ? 'border-brand-500 bg-brand-500 text-white'
            : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300',
        )}
      >
        All
      </button>
      {CATEGORY_ORDER.map((category) => (
        <button
          key={category}
          onClick={() => onSelect(category)}
          className={cn(
            'rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
            selected === category
              ? 'border-brand-500 bg-brand-500 text-white'
              : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300',
          )}
        >
          {CATEGORY_LABELS[category]}
        </button>
      ))}
    </div>
  );
}
