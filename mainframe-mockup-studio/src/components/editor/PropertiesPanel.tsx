import { useRef } from 'react';
import { FlipHorizontal, FlipVertical, RotateCw, ImagePlus, ArrowUpToLine, ArrowDownToLine, AlignCenter } from 'lucide-react';
import type { ArtworkLayer } from '@/types';
import { Button } from '@/components/ui/Button';

interface PropertiesPanelProps {
  layer: ArtworkLayer | undefined;
  onChange: (transform: Partial<ArtworkLayer['transform']>) => void;
  onRename: (name: string) => void;
  onReplaceImage: (file: File) => void;
  onReorder: (direction: 'front' | 'back') => void;
  onCenter: () => void;
  onResetSize: () => void;
  onChangeText: (updates: Partial<Pick<ArtworkLayer, 'textContent' | 'fill' | 'fontSize'>>) => void;
}

export function PropertiesPanel({
  layer,
  onChange,
  onRename,
  onReplaceImage,
  onReorder,
  onCenter,
  onResetSize,
  onChangeText,
}: PropertiesPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  if (!layer) {
    return (
      <div className="rounded-xl border border-dashed border-neutral-200 p-4 text-center text-sm text-neutral-400 dark:border-neutral-700">
        Select a layer to edit its properties.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">Properties</p>

      <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-700 dark:bg-neutral-900/60">
        <label className="mb-2 flex flex-col gap-1 text-xs text-neutral-500">
          Layer name
          <input
            type="text"
            value={layer.name}
            onChange={(e) => onRename(e.target.value)}
            className="rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
          />
        </label>

        <div className="mb-2 flex items-center gap-2">
          <img
            src={layer.imageUrl}
            alt={layer.name}
            className="h-12 w-12 rounded-lg border border-neutral-200 object-cover dark:border-neutral-700"
          />
          <div className="flex-1">
            <p className="text-xs font-medium text-neutral-600 dark:text-neutral-300">Image</p>
            <p className="text-[11px] text-neutral-400">Replace the selected artwork</p>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/svg+xml"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onReplaceImage(file);
            e.target.value = '';
          }}
        />
        <Button variant="secondary" size="sm" className="w-full" onClick={() => fileInputRef.current?.click()}>
          <ImagePlus className="mr-2 h-4 w-4" />
          Replace image
        </Button>
      </div>

      {layer.type === 'text' && (
        <div className="rounded-xl border border-neutral-200 bg-white p-3 dark:border-neutral-700 dark:bg-neutral-900">
          <label className="mb-2 flex flex-col gap-1 text-xs text-neutral-500">
            Text content
            <textarea
              rows={3}
              value={layer.textContent || ''}
              onChange={(e) => onChangeText({ textContent: e.target.value })}
              className="rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
            />
          </label>

          <label className="mb-2 flex flex-col gap-1 text-xs text-neutral-500">
            Text color
            <input
              type="color"
              value={layer.fill || '#111111'}
              onChange={(e) => onChangeText({ fill: e.target.value })}
              className="h-10 w-full rounded-lg border border-neutral-200 bg-white p-1 dark:border-neutral-700 dark:bg-neutral-900"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs text-neutral-500">
            Font size
            <input
              type="number"
              min={12}
              max={160}
              value={layer.fontSize || 32}
              onChange={(e) => onChangeText({ fontSize: Number(e.target.value) })}
              className="rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
            />
          </label>
        </div>
      )}

      <div>
        <div className="mb-1 flex items-center justify-between text-xs text-neutral-500">
          <span>Opacity</span>
          <span>{Math.round(layer.transform.opacity * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={layer.transform.opacity}
          onChange={(e) => onChange({ opacity: Number(e.target.value) })}
          className="w-full accent-brand-500"
        />
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between text-xs text-neutral-500">
          <span>Rotation</span>
          <span>{Math.round(layer.transform.rotation)}°</span>
        </div>
        <input
          type="range"
          min={-180}
          max={180}
          step={1}
          value={layer.transform.rotation}
          onChange={(e) => onChange({ rotation: Number(e.target.value) })}
          className="w-full accent-brand-500"
        />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onChange({ flipX: !layer.transform.flipX })}
        >
          <FlipHorizontal className="h-4 w-4" />
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onChange({ flipY: !layer.transform.flipY })}
        >
          <FlipVertical className="h-4 w-4" />
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onChange({ rotation: (layer.transform.rotation + 90) % 360 })}
        >
          <RotateCw className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs text-neutral-500">
        <label className="flex flex-col gap-1">
          X
          <input
            type="number"
            value={Math.round(layer.transform.x)}
            onChange={(e) => onChange({ x: Number(e.target.value) })}
            className="rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
          />
        </label>
        <label className="flex flex-col gap-1">
          Y
          <input
            type="number"
            value={Math.round(layer.transform.y)}
            onChange={(e) => onChange({ y: Number(e.target.value) })}
            className="rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" size="sm" onClick={() => onReorder('front')}>
          <ArrowUpToLine className="mr-2 h-4 w-4" />
          Front
        </Button>
        <Button variant="secondary" size="sm" onClick={() => onReorder('back')}>
          <ArrowDownToLine className="mr-2 h-4 w-4" />
          Back
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" size="sm" onClick={onCenter}>
          <AlignCenter className="mr-2 h-4 w-4" />
          Center
        </Button>
        <Button variant="secondary" size="sm" onClick={onResetSize}>
          Reset size
        </Button>
      </div>
    </div>
  );
}
