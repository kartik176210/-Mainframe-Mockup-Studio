import { useCallback, useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/svg+xml'];
const MAX_SIZE_BYTES = 15 * 1024 * 1024; // 15MB

interface ArtworkUploaderProps {
  onFileSelected: (file: File) => void;
  onAddText: () => void;
  compact?: boolean;
}

export function ArtworkUploader({ onFileSelected, onAddText, compact }: ArtworkUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const validateAndEmit = useCallback(
    (file: File | undefined) => {
      if (!file) return;
      if (!ACCEPTED_TYPES.includes(file.type)) {
        toast.error('Please upload a PNG, JPG, or SVG file.');
        return;
      }
      if (file.size > MAX_SIZE_BYTES) {
        toast.error('File is too large. Max size is 15MB.');
        return;
      }
      onFileSelected(file);
    },
    [onFileSelected],
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        validateAndEmit(e.dataTransfer.files?.[0]);
      }}
      onClick={() => inputRef.current?.click()}
      className={cn(
        'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 text-center transition-colors hover:border-brand-400 hover:bg-brand-50/50 dark:border-neutral-700 dark:bg-neutral-900 dark:hover:bg-brand-950/20',
        compact ? 'p-3' : 'p-8',
        isDragging && 'border-brand-500 bg-brand-50 dark:bg-brand-950/30',
      )}
    >
      <UploadCloud className={cn('text-brand-500', compact ? 'h-5 w-5' : 'h-8 w-8')} />
      <div>
        <p className={cn('font-medium', compact ? 'text-xs' : 'text-sm')}>
          {compact ? 'Upload artwork' : 'Drop your artwork here, or click to browse'}
        </p>
        {!compact && (
          <p className="mt-1 text-xs text-neutral-400">PNG, JPG, or SVG — up to 15MB</p>
        )}
      </div>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onAddText();
        }}
        className="rounded-full border border-brand-200 bg-white px-3 py-1 text-xs font-medium text-brand-600 transition-colors hover:bg-brand-50 dark:border-brand-900/40 dark:bg-neutral-950 dark:text-brand-300"
      >
        Add text
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        className="hidden"
        onChange={(e) => validateAndEmit(e.target.files?.[0])}
      />
    </div>
  );
}
