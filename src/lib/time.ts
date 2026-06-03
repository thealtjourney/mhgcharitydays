import { addDays, isWeekend, parseISO, differenceInCalendarDays, format } from 'date-fns';

// Add N working days (skipping Sat/Sun) to a date.
export function addWorkingDays(start: Date, days: number): Date {
  let d = new Date(start);
  let remaining = days;
  while (remaining > 0) {
    d = addDays(d, 1);
    if (!isWeekend(d)) remaining -= 1;
  }
  return d;
}

// Working days between two dates (exclusive of start, inclusive of end).
export function workingDaysBetween(from: Date, to: Date): number {
  if (to <= from) return 0;
  let count = 0;
  let cursor = addDays(from, 1);
  while (cursor <= to) {
    if (!isWeekend(cursor)) count += 1;
    cursor = addDays(cursor, 1);
  }
  return count;
}

// The Mereside financial year (1 April → 31 March).
export function financialYearBounds(now: Date = new Date()): { start: Date; end: Date; label: string } {
  const y = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  const start = new Date(y, 3, 1);
  const end = new Date(y + 1, 2, 31, 23, 59, 59);
  return { start, end, label: `${y}/${(y + 1).toString().slice(2)}` };
}

export function formatDate(iso: string): string {
  return format(parseISO(iso), 'EEE d MMM');
}

export function formatLongDate(iso: string): string {
  return format(parseISO(iso), 'EEEE d MMMM yyyy');
}

export function hoursUntil(isoDate: string, now: Date = new Date()): number {
  const target = parseISO(isoDate);
  return (target.getTime() - now.getTime()) / 36e5;
}

export function isPast(isoDate: string, now: Date = new Date()): boolean {
  return differenceInCalendarDays(parseISO(isoDate), now) < 0;
}

export function isToday(isoDate: string, now: Date = new Date()): boolean {
  return differenceInCalendarDays(parseISO(isoDate), now) === 0;
}
