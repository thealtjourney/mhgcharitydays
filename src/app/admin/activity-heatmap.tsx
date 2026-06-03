import { addDays, format, parseISO, startOfWeek } from 'date-fns';
import { cn } from '@/lib/utils';

// 52-week grid (rows = days of week, columns = weeks). Cell intensity = hours that day.
export function ActivityHeatmap({
  data,
  fyStart,
}: {
  data: Array<{ date: string; hours: number }>;
  fyStart: string;
}) {
  const byDate = new Map(data.map((d) => [d.date, d.hours]));
  const start = startOfWeek(parseISO(fyStart), { weekStartsOn: 1 });
  const weeks = 52;

  const max = Math.max(1, ...data.map((d) => d.hours));

  // Build columns left→right (weeks), each with 7 days (Mon→Sun).
  const cols: Array<{ weekStart: Date; days: Array<{ date: string; hours: number }> }> = [];
  for (let w = 0; w < weeks; w++) {
    const weekStart = addDays(start, w * 7);
    const days: Array<{ date: string; hours: number }> = [];
    for (let d = 0; d < 7; d++) {
      const day = addDays(weekStart, d);
      const iso = format(day, 'yyyy-MM-dd');
      days.push({ date: iso, hours: byDate.get(iso) ?? 0 });
    }
    cols.push({ weekStart, days });
  }

  function intensity(hours: number): string {
    if (hours === 0) return 'bg-warmth-50';
    const t = hours / max;
    if (t < 0.25) return 'bg-warmth-200';
    if (t < 0.5) return 'bg-warmth-300';
    if (t < 0.75) return 'bg-warmth-500';
    return 'bg-warmth-700';
  }

  // Month labels — show first column whose month differs from previous.
  const monthLabels: Array<{ idx: number; label: string }> = [];
  let prev = '';
  cols.forEach((c, i) => {
    const m = format(c.weekStart, 'MMM');
    if (m !== prev) {
      monthLabels.push({ idx: i, label: m });
      prev = m;
    }
  });

  return (
    <div className="overflow-x-auto pb-2">
      <div className="inline-flex flex-col gap-1">
        {/* month labels */}
        <div className="flex h-4 items-end gap-[3px] pl-7 text-[10px] uppercase tracking-wider text-muted-foreground">
          {cols.map((_, i) => {
            const label = monthLabels.find((m) => m.idx === i)?.label;
            return (
              <div key={i} className="w-[14px]">
                {label ?? ''}
              </div>
            );
          })}
        </div>
        <div className="flex gap-[3px]">
          {/* day-of-week labels */}
          <div className="mr-1 flex flex-col gap-[3px] text-[10px] text-muted-foreground">
            {['Mon', '', 'Wed', '', 'Fri', '', 'Sun'].map((d, i) => (
              <div key={i} className="flex h-[14px] items-center">
                {d}
              </div>
            ))}
          </div>
          {cols.map((c, i) => (
            <div key={i} className="flex flex-col gap-[3px]">
              {c.days.map((d) => (
                <div
                  key={d.date}
                  title={d.hours > 0 ? `${d.date} · ${d.hours} hrs` : d.date}
                  className={cn('h-[14px] w-[14px] rounded-sm', intensity(d.hours))}
                />
              ))}
            </div>
          ))}
        </div>
        {/* legend */}
        <div className="ml-7 mt-2 flex items-center gap-2 text-[11px] text-muted-foreground">
          <span>Less</span>
          {['bg-warmth-50', 'bg-warmth-200', 'bg-warmth-300', 'bg-warmth-500', 'bg-warmth-700'].map((c) => (
            <span key={c} className={cn('h-3 w-3 rounded-sm', c)} />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
