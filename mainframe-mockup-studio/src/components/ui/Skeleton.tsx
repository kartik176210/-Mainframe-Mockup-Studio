import { cn } from '@/lib/utils';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-lg bg-neutral-200/70 dark:bg-neutral-800',
        className,
      )}
    />
  );
}

export function MockupCardSkeleton() {
  return (
    <div className="rounded-xl2 border border-neutral-200/70 p-3 dark:border-neutral-800">
      <Skeleton className="mb-3 aspect-square w-full" />
      <Skeleton className="mb-2 h-4 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="rounded-xl2 border border-neutral-200/70 p-5 dark:border-neutral-800">
      <Skeleton className="mb-3 h-4 w-24" />
      <Skeleton className="h-8 w-16" />
    </div>
  );
}
