import { cn } from '@/lib/utils';

// Simple but distinct: a soft warm circle housing the 'mhg' wordmark.
export function Wordmark({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <span className="relative inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-warmth-400 to-warmth-600 text-[11px] font-bold tracking-tight text-white shadow-soft">
        mhg
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-sm font-semibold tracking-tight text-foreground">
          Charity Days
        </span>
        <span className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          Swap Shop
        </span>
      </span>
    </div>
  );
}
