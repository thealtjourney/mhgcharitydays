// Big circular gauge for the home hero.
// Renders three rings on the same circle:
//   1. Background ring (muted neutral) — the full annual potential.
//   2. Delivered + Committed combined (sage) — what's "on the way" or done.
//   3. Delivered (warmth) — what's been delivered, layered on top.
// The number in the centre is the headline — hours delivered YTD.

import { formatHours } from '@/lib/utils';

interface Props {
  delivered: number;
  committed: number;
  max: number;
  size?: number;
  strokeWidth?: number;
}

export function HoursGauge({
  delivered,
  committed,
  max,
  size = 320,
  strokeWidth = 22,
}: Props) {
  const cx = size / 2;
  const cy = size / 2;
  const r = (size - strokeWidth) / 2 - 2;
  const C = 2 * Math.PI * r;

  const deliveredLen = Math.min(delivered, max) / max * C;
  const combinedLen = Math.min(delivered + committed, max) / max * C;

  const pctDelivered = max > 0 ? (delivered / max) * 100 : 0;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        viewBox={`0 0 ${size} ${size}`}
        width={size}
        height={size}
        className="-rotate-90"
        aria-label={`${delivered} hours delivered out of ${max} annual potential`}
      >
        <defs>
          <linearGradient id="hg-warmth" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(16 80% 58%)" />
            <stop offset="100%" stopColor="hsl(16 70% 46%)" />
          </linearGradient>
          <linearGradient id="hg-sage" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(152 30% 50%)" />
            <stop offset="100%" stopColor="hsl(152 30% 38%)" />
          </linearGradient>
        </defs>

        {/* track */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="hsl(36 18% 88%)"
          strokeWidth={strokeWidth}
        />

        {/* committed + delivered combined */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="url(#hg-sage)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${combinedLen} ${C}`}
        />

        {/* delivered, layered on top */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="url(#hg-warmth)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${deliveredLen} ${C}`}
        />
      </svg>

      {/* Centre content */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-warmth-700/80">
          delivered
        </p>
        <p
          className="font-semibold tracking-tight text-warmth-900"
          style={{ fontSize: size * 0.22, lineHeight: 1 }}
        >
          {delivered}
        </p>
        <p className="mt-1 text-sm font-medium text-foreground/70">hours of help</p>
        <div className="mt-4 flex items-center gap-2 rounded-full bg-sage-100/60 px-3 py-1 text-xs font-medium text-sage-700">
          <span className="h-1.5 w-1.5 rounded-full bg-sage-500" />
          +{formatHours(committed)} on the way
        </div>
        <p className="mt-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          {pctDelivered < 1 ? '<1%' : `${Math.round(pctDelivered)}%`} of {max.toLocaleString()}
        </p>
      </div>
    </div>
  );
}
