import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { MockupTemplate } from '@/types';
import { CATEGORY_LABELS } from '@/data/mockupCatalog';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

interface MockupCardProps {
  mockup: MockupTemplate;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
}

export function MockupCard({ mockup, isFavorite, onToggleFavorite }: MockupCardProps) {
  const navigate = useNavigate();
  const [selectedVariantId, setSelectedVariantId] = useState(mockup.defaultVariantId ?? mockup.variants?.[0]?.id);

  useEffect(() => {
    setSelectedVariantId(mockup.defaultVariantId ?? mockup.variants?.[0]?.id);
  }, [mockup.$id, mockup.defaultVariantId]);

  const selectedVariant = mockup.variants?.find((variant) => variant.id === selectedVariantId);

  return (
    <Card
      className="group cursor-pointer overflow-hidden p-3"
      onClick={() =>
        navigate(
          `/editor/new?mockupId=${mockup.$id}${selectedVariant ? `&variantId=${selectedVariant.id}` : ''}`,
        )
      }
    >
      <div className="relative mb-3 aspect-square overflow-hidden rounded-xl bg-neutral-50 dark:bg-neutral-800">
        <img
          src={selectedVariant?.previewSrc ?? mockup.previewSrc}
          alt={mockup.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(mockup.$id);
          }}
          aria-label="Toggle favorite"
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-neutral-500 shadow-sm backdrop-blur transition-colors hover:text-red-500 dark:bg-neutral-900/80"
        >
          <Heart className={cn('h-4 w-4', isFavorite && 'fill-red-500 text-red-500')} />
        </button>
        {mockup.isPremium && (
          <span className="absolute left-2 top-2 rounded-full bg-brand-500 px-2 py-0.5 text-[10px] font-semibold text-white">
            PREMIUM
          </span>
        )}
      </div>
      {mockup.variants && mockup.variants.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {mockup.variants.map((variant) => (
            <button
              key={variant.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedVariantId(variant.id);
              }}
              className={cn(
                'flex items-center gap-2 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors',
                selectedVariantId === variant.id
                  ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300'
                  : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800',
              )}
              aria-label={`Choose ${variant.label}`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full border border-black/10"
                style={{ backgroundColor: variant.swatch }}
              />
              {variant.label}
            </button>
          ))}
        </div>
      )}
      <p className="mt-2 truncate text-sm font-semibold">{mockup.name}</p>
      <p className="text-xs text-neutral-400">{CATEGORY_LABELS[mockup.category]}</p>
    </Card>
  );
}
