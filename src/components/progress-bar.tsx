import { cn } from '@/lib/utils';

export function ProgressBar({
  value,
  max,
  className,
  barClassName,
}: {
  value: number;
  max: number;
  className?: string;
  barClassName?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div
      className={cn(
        'relative h-2 w-full overflow-hidden rounded-full bg-warmth-100',
        className
      )}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <div
        className={cn(
          'h-full rounded-full bg-gradient-to-r from-warmth-500 to-warmth-600 transition-all',
          barClassName
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
