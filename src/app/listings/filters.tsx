'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Filter, X } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { categoryLabel } from '@/components/category-icon';
import type { Category, ListingStatus } from '@/lib/types';

const STATUSES: Array<ListingStatus | 'all'> = ['all', 'Open', 'Filled', 'In Progress', 'Completed'];

export function ListingsFilters({
  initial,
  categories,
}: {
  initial: {
    category: Category | 'all';
    status: ListingStatus | 'all';
    location: string;
    date_from?: string;
    date_to?: string;
    has_capacity: boolean;
  };
  categories: readonly Category[];
}) {
  const router = useRouter();
  const [category, setCategory] = React.useState(initial.category);
  const [status, setStatus] = React.useState(initial.status);
  const [location, setLocation] = React.useState(initial.location);
  const [from, setFrom] = React.useState(initial.date_from ?? '');
  const [to, setTo] = React.useState(initial.date_to ?? '');
  const [hasCapacity, setHasCapacity] = React.useState(initial.has_capacity);

  // Debounce all changes through the URL so the server can do the work.
  React.useEffect(() => {
    const params = new URLSearchParams();
    if (category !== 'all') params.set('category', category);
    if (status !== 'all') params.set('status', status);
    if (location) params.set('location', location);
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    if (hasCapacity) params.set('has_capacity', '1');
    const t = setTimeout(() => {
      router.replace('/listings' + (params.size ? `?${params.toString()}` : ''));
    }, 200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, status, location, from, to, hasCapacity]);

  function reset() {
    setCategory('all');
    setStatus('all');
    setLocation('');
    setFrom('');
    setTo('');
    setHasCapacity(false);
  }

  const filtersActive =
    category !== 'all' ||
    status !== 'all' ||
    location !== '' ||
    from !== '' ||
    to !== '' ||
    hasCapacity;

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <Filter className="h-4 w-4 text-muted-foreground" /> Filters
          </p>
          {filtersActive && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <X className="h-3 w-3" /> Clear
            </button>
          )}
        </div>

        <Separator className="my-4" />

        <div className="space-y-5">
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Status</Label>
            <div className="flex flex-wrap gap-1.5">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={cn(
                    'rounded-full px-3 py-1 text-xs transition-colors',
                    status === s
                      ? 'bg-warmth-600 text-white'
                      : 'bg-muted text-foreground/70 hover:bg-warmth-100'
                  )}
                >
                  {s === 'all' ? 'All' : s}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Category</Label>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setCategory('all')}
                className={cn(
                  'rounded-full px-3 py-1 text-xs',
                  category === 'all'
                    ? 'bg-warmth-600 text-white'
                    : 'bg-muted text-foreground/70 hover:bg-warmth-100'
                )}
              >
                All
              </button>
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={cn(
                    'rounded-full px-3 py-1 text-xs',
                    category === c
                      ? 'bg-warmth-600 text-white'
                      : 'bg-muted text-foreground/70 hover:bg-warmth-100'
                  )}
                >
                  {categoryLabel(c)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="loc" className="text-xs uppercase tracking-wide text-muted-foreground">
              Location
            </Label>
            <Input
              id="loc"
              placeholder="Town, scheme, postcode"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-2">
              <Label htmlFor="from" className="text-xs uppercase tracking-wide text-muted-foreground">
                From
              </Label>
              <Input id="from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="to" className="text-xs uppercase tracking-wide text-muted-foreground">
                To
              </Label>
              <Input id="to" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border/70 bg-card px-3 py-2.5 text-sm">
            <input
              type="checkbox"
              checked={hasCapacity}
              onChange={(e) => setHasCapacity(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-input text-warmth-600 focus:ring-warmth-500"
            />
            <span>
              <span className="font-medium">Has capacity</span>
              <span className="block text-xs text-muted-foreground">Only show listings still taking offers</span>
            </span>
          </label>
        </div>
      </CardContent>
    </Card>
  );
}
