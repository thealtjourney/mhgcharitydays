import { redirect } from 'next/navigation';
import Link from 'next/link';
import { CalendarCheck, Clock, ListChecks, ShieldCheck, ArrowRight, Plus } from 'lucide-react';
import { AppHeader } from '@/components/app-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge, listingStatusBadge, offerStatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { getCurrentUser, isLineManager } from '@/lib/auth';
import {
  committedHoursForUser,
  deliveredHoursForUser,
  pendingApprovalsForManager,
  userOffers,
} from '@/lib/queries';
import { getDb } from '@/lib/db';
import type { Listing } from '@/lib/types';
import { formatDate } from '@/lib/time';
import { formatHours, pct } from '@/lib/utils';
import { ProgressBar } from '@/components/progress-bar';
import { runAutoApprovals } from '@/lib/auto-approve';

const ANNUAL_ALLOWANCE = 14;

export default function DashboardPage() {
  const user = getCurrentUser();
  if (!user) redirect('/sign-in');
  runAutoApprovals();

  const delivered = deliveredHoursForUser(user.id);
  const committed = committedHoursForUser(user.id);
  const used = delivered + committed; // counted against allowance once approved
  const remaining = Math.max(0, ANNUAL_ALLOWANCE - used);
  const usedPct = pct(used, ANNUAL_ALLOWANCE);

  const myListings = getDb()
    .prepare('SELECT * FROM listings WHERE requester_id = ? ORDER BY date DESC')
    .all(user.id) as Listing[];

  const offers = userOffers(user.id);
  const completedOffers = offers.filter((o) => o.status === 'completed');
  const upcomingOffers = offers.filter((o) =>
    ['pending_requester', 'awaiting_manager', 'approved', 'auto_approved'].includes(o.status)
  );

  const manager = isLineManager(user.id);
  const pending = manager ? pendingApprovalsForManager(user.id) : [];

  return (
    <>
      <AppHeader />
      <main className="container mx-auto max-w-6xl px-6 py-10">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Your dashboard</h1>
            <p className="text-muted-foreground">A quick look at your year so far.</p>
          </div>
          <Button asChild>
            <Link href="/listings/new">
              <Plus className="h-4 w-4" /> New listing
            </Link>
          </Button>
        </div>

        {/* Hours summary */}
        <section className="mt-8 grid gap-5 md:grid-cols-3">
          <Card className="md:col-span-2">
            <CardContent className="space-y-5 p-7">
              <div className="flex items-baseline justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    Your charity time
                  </p>
                  <p className="mt-1 text-3xl font-semibold tracking-tight">
                    {used} <span className="text-base font-normal text-muted-foreground">of {ANNUAL_ALLOWANCE} hrs</span>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {remaining} hrs remaining this financial year
                  </p>
                </div>
                <p className="text-3xl font-semibold text-warmth-700">{usedPct}%</p>
              </div>
              <ProgressBar value={used} max={ANNUAL_ALLOWANCE} />
              <div className="grid grid-cols-2 gap-4">
                <Stat
                  icon={<CalendarCheck className="h-4 w-4" />}
                  label="Delivered"
                  value={formatHours(delivered)}
                  desc="Both sides confirmed"
                  tone="emerald"
                />
                <Stat
                  icon={<Clock className="h-4 w-4" />}
                  label="Committed"
                  value={formatHours(committed)}
                  desc="Approved & on the calendar"
                  tone="sage"
                />
              </div>
            </CardContent>
          </Card>

          {manager ? (
            <Card className="border-warmth-200/70 bg-warmth-50/40">
              <CardContent className="space-y-3 p-7">
                <p className="text-xs uppercase tracking-wide text-warmth-700">As a line manager</p>
                <p className="text-4xl font-semibold tracking-tight">{pending.length}</p>
                <p className="text-sm text-muted-foreground">
                  {pending.length === 1 ? 'approval awaiting your decision.' : 'approvals awaiting your decision.'}
                </p>
                <Button asChild variant="default" size="sm">
                  <Link href="/approvals">
                    Open approvals <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="space-y-3 p-7">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Your role</p>
                <p className="text-base font-medium">
                  {user.job_title}
                </p>
                <p className="text-sm text-muted-foreground">{user.directorate}</p>
                <Separator className="my-2" />
                <p className="text-xs text-muted-foreground">
                  Mereside colleagues get 14 hours (2 days) each year to spend on social good. Use them
                  by 31 March — they don't roll over.
                </p>
              </CardContent>
            </Card>
          )}
        </section>

        {/* Upcoming + history */}
        <section className="mt-10 grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
              <CardTitle className="text-base">Your upcoming offers</CardTitle>
              <span className="text-xs text-muted-foreground">{upcomingOffers.length}</span>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingOffers.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No upcoming offers. <Link href="/listings" className="text-warmth-700 hover:underline">Browse open listings</Link>.
                </p>
              ) : (
                <ul className="space-y-2">
                  {upcomingOffers.map((o) => {
                    const sb = offerStatusBadge(o.status);
                    return (
                      <li key={o.id}>
                        <Link
                          href={`/listings/${o.listing.id}`}
                          className="flex items-start justify-between gap-3 rounded-lg border border-border/60 px-3 py-2.5 transition-colors hover:bg-muted/40"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{o.listing.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatDate(o.listing.date)} · {o.listing.location} · {formatHours(o.hours)}
                            </p>
                          </div>
                          <Badge variant={sb.variant}>{sb.label}</Badge>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
              <CardTitle className="text-base">Your contribution history</CardTitle>
              <span className="text-xs text-muted-foreground">{completedOffers.length}</span>
            </CardHeader>
            <CardContent className="space-y-3">
              {completedOffers.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Nothing completed yet — your delivered hours will show up here.
                </p>
              ) : (
                <ul className="space-y-2">
                  {completedOffers.map((o) => (
                    <li key={o.id}>
                      <Link
                        href={`/listings/${o.listing.id}`}
                        className="flex items-start justify-between gap-3 rounded-lg border border-border/60 px-3 py-2.5 transition-colors hover:bg-muted/40"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{o.listing.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(o.listing.date)} · {o.listing.location}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-sage-700">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          {formatHours(o.hours)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </section>

        {/* My listings */}
        <section className="mt-10">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Listings you've created</h2>
              <p className="text-sm text-muted-foreground">
                {myListings.length} total.
              </p>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/listings/new">
                <Plus className="h-3.5 w-3.5" /> Create another
              </Link>
            </Button>
          </div>

          {myListings.length === 0 ? (
            <Card className="mt-4">
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                You haven't created any listings yet.
              </CardContent>
            </Card>
          ) : (
            <ul className="mt-4 grid gap-3">
              {myListings.map((l) => {
                const sb = listingStatusBadge(l.status);
                return (
                  <li key={l.id}>
                    <Link
                      href={`/listings/${l.id}`}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-card px-4 py-3 shadow-soft transition-all hover:shadow-lift"
                    >
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-warmth-50">
                          <ListChecks className="h-4 w-4 text-warmth-700" />
                        </span>
                        <div>
                          <p className="text-sm font-medium">{l.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(l.date)} · {l.location} · {l.helpers_needed}{' '}
                            {l.helpers_needed === 1 ? 'helper' : 'helpers'}
                          </p>
                        </div>
                      </div>
                      <Badge variant={sb.variant}>{sb.label}</Badge>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}

function Stat({
  icon,
  label,
  value,
  desc,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  desc: string;
  tone: 'emerald' | 'sage';
}) {
  const tones = {
    emerald: 'bg-emerald-50 text-emerald-800',
    sage: 'bg-sage-50 text-sage-800',
  } as const;
  return (
    <div className="rounded-lg border border-border/60 bg-card p-4">
      <p className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
        <span className={`inline-flex h-5 w-5 items-center justify-center rounded-full ${tones[tone]}`}>{icon}</span>
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
      <p className="text-xs text-muted-foreground">{desc}</p>
    </div>
  );
}
