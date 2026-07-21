import type { MockupTemplate } from '@/types';
import { MockupCard } from './MockupCard';
import { MockupCardSkeleton } from '@/components/ui/Skeleton';

interface MockupGridProps {
  mockups: MockupTemplate[];
  favoriteIds: Set<string>;
  onToggleFavorite: (id: string) => void;
  isLoading?: boolean;
}

export function MockupGrid({ mockups, favoriteIds, onToggleFavorite, isLoading }: MockupGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: 10 }).map((_, i) => (
          <MockupCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (mockups.length === 0) {
    return (
      <div className="rounded-xl2 border border-dashed border-neutral-200 p-12 text-center text-sm text-neutral-400 dark:border-neutral-700">
        No mockups match your search or filters.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {mockups.map((mockup) => (
        <MockupCard
          key={mockup.$id}
          mockup={mockup}
          isFavorite={favoriteIds.has(mockup.$id)}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </div>
  );
}
