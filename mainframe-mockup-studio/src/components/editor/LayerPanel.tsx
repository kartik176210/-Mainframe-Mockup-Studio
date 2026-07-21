import { Eye, EyeOff, Lock, Unlock, Copy, Trash2, GripVertical } from 'lucide-react';
import type { ArtworkLayer } from '@/types';
import { cn } from '@/lib/utils';

interface LayerPanelProps {
  layers: ArtworkLayer[];
  selectedLayerId: string | null;
  onSelect: (id: string) => void;
  onToggleVisibility: (id: string) => void;
  onToggleLock: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
}

export function LayerPanel({
  layers,
  selectedLayerId,
  onSelect,
  onToggleVisibility,
  onToggleLock,
  onDuplicate,
  onDelete,
}: LayerPanelProps) {
  const sorted = [...layers].sort((a, b) => b.zIndex - a.zIndex);

  return (
    <div className="flex flex-col gap-1">
      <p className="mb-1 px-1 text-xs font-semibold uppercase tracking-wide text-neutral-400">
        Layers ({layers.length})
      </p>
      {sorted.length === 0 && (
        <p className="px-1 text-sm text-neutral-400">Upload artwork to create your first layer.</p>
      )}
      {sorted.map((layer) => (
        <div
          key={layer.id}
          onClick={() => onSelect(layer.id)}
          className={cn(
            'group flex cursor-pointer items-center gap-2 rounded-lg border border-transparent px-2 py-2 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800',
            selectedLayerId === layer.id &&
              'border-brand-300 bg-brand-50 dark:border-brand-800 dark:bg-brand-950/40',
          )}
        >
          <GripVertical className="h-4 w-4 shrink-0 text-neutral-300" />
          <img
            src={layer.imageUrl}
            alt={layer.name}
            className="h-8 w-8 shrink-0 rounded-md border border-neutral-200 object-cover dark:border-neutral-700"
          />
          <span className="flex-1 truncate">{layer.name}</span>
          <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleVisibility(layer.id);
              }}
              className="rounded p-1 hover:bg-neutral-200 dark:hover:bg-neutral-700"
              title={layer.visible ? 'Hide layer' : 'Show layer'}
            >
              {layer.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleLock(layer.id);
              }}
              className="rounded p-1 hover:bg-neutral-200 dark:hover:bg-neutral-700"
              title={layer.locked ? 'Unlock layer' : 'Lock layer'}
            >
              {layer.locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDuplicate(layer.id);
              }}
              className="rounded p-1 hover:bg-neutral-200 dark:hover:bg-neutral-700"
              title="Duplicate layer"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(layer.id);
              }}
              className="rounded p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
              title="Delete layer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
