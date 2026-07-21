import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { MockupGrid } from '@/components/mockups/MockupGrid';
import { CategoryFilter } from '@/components/mockups/CategoryFilter';
import { MOCKUP_CATALOG } from '@/data/mockupCatalog';
import type { MockupCategory } from '@/types';
import { useFavorites } from '@/hooks/useFavorites';
import { useDebounce } from '@/hooks/useDebounce';

export default function MockupLibrary() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<MockupCategory | 'all'>('all');
  const debouncedSearch = useDebounce(search, 200);
  const { favoriteIds, toggleFavorite } = useFavorites();

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return MOCKUP_CATALOG.filter((m) => {
      const matchesCategory = category === 'all' || m.category === category;
      const matchesSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [debouncedSearch, category]);

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-bold">Mockup Library</h1>
      <p className="mt-1 text-neutral-400">
        Choose a template to start designing your packaging.
      </p>

      <div className="mt-6 flex flex-col gap-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search mockups by name or tag..."
            className="w-full rounded-xl border border-neutral-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-neutral-700 dark:bg-neutral-900 dark:focus:ring-brand-900/40"
          />
        </div>
        <CategoryFilter selected={category} onSelect={setCategory} />
      </div>

      <div className="mt-6">
        <MockupGrid mockups={filtered} favoriteIds={favoriteIds} onToggleFavorite={toggleFavorite} />
      </div>
    </div>
  );
}
