import { redirect } from 'next/navigation';
import { AppHeader } from '@/components/app-header';
import { ListingCard } from '@/components/listing-card';
import { getCurrentUser } from '@/lib/auth';
import { getListings } from '@/lib/queries';
import { runAutoApprovals } from '@/lib/auto-approve';
import type { Category, ListingStatus } from '@/lib/types';
import { CATEGORIES } from '@/lib/types';
import { ListingsFilters } from './filters';
import { Card, CardContent } from '@/components/ui/card';
import { CategoryIcon, categoryLabel } from '@/components/category-icon';
import { Search } from 'lucide-react';

export default function ListingsPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const user = getCurrentUser();
  if (!user) redirect('/sign-in');
  runAutoApprovals();

  const category = (searchParams.category as Category) || 'all';
  const status = (searchParams.status as ListingStatus | 'all') || 'all';
  const location = typeof searchParams.location === 'string' ? searchParams.location : '';
  const date_from = typeof searchParams.from === 'string' ? searchParams.from : undefined;
  const date_to = typeof searchParams.to === 'string' ? searchParams.to : undefined;
  const has_capacity = searchParams.has_capacity === '1';

  const listings = getListings({
    category,
    status,
    location: location || undefined,
    date_from,
    date_to,
    has_capacity,
  });

  return (
    <>
      <AppHeader />
      <main className="container mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight">Browse listings</h1>
          <p className="text-muted-foreground">
            {listings.length} {listings.length === 1 ? 'listing' : 'listings'} matching your
            filters.
          </p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <ListingsFilters
              initial={{
                category,
                status,
                location,
                date_from,
                date_to,
                has_capacity,
              }}
              categories={CATEGORIES}
            />
          </aside>
          <section>
            {listings.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-warmth-100 text-warmth-700">
                    <Search className="h-5 w-5" />
                  </span>
                  <p className="text-base font-medium">Nothing matches those filters.</p>
                  <p className="max-w-md text-sm text-muted-foreground">
                    Try clearing a filter, or check back tomorrow — new listings appear regularly as
                    colleagues plan community projects.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {listings.map((l) => (
                  <ListingCard key={l.id} listing={l} />
                ))}
              </div>
            )}

            {/* Tiny category chip strip for visual interest */}
            <div className="mt-12 hidden flex-wrap gap-2 md:flex">
              {CATEGORIES.map((c) => (
                <span
                  key={c}
                  className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1 text-xs text-muted-foreground shadow-soft"
                >
                  <CategoryIcon category={c} className="h-3 w-3" />
                  {categoryLabel(c)}
                </span>
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
