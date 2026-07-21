import { useMemo } from 'react';
import { MockupGrid } from '@/components/mockups/MockupGrid';
import { MOCKUP_CATALOG } from '@/data/mockupCatalog';
import { useFavorites } from '@/hooks/useFavorites';

export default function Favorites() {
  const { favoriteIds, toggleFavorite, isLoading } = useFavorites();

  const favoriteMockups = useMemo(
    () => MOCKUP_CATALOG.filter((m) => favoriteIds.has(m.$id)),
    [favoriteIds],
  );

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-bold">Favorites</h1>
      <p className="mt-1 text-neutral-400">Mockups you&apos;ve starred for quick access.</p>

      <div className="mt-6">
        <MockupGrid
          mockups={favoriteMockups}
          favoriteIds={favoriteIds}
          onToggleFavorite={toggleFavorite}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
