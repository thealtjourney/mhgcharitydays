import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, Plus, Compass, LineChart, CheckCircle2, Clock } from 'lucide-react';
import { AppHeader } from '@/components/app-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ListingCard } from '@/components/listing-card';
import { getCurrentUser, isLineManager } from '@/lib/auth';
import {
  committedHoursForUser,
  deliveredHoursForUser,
  getListings,
  pendingApprovalsForManager,
} from '@/lib/queries';
import { getDb } from '@/lib/db';
import { runAutoApprovals } from '@/lib/auto-approve';
import { HOURS_PER_PERSON } from '@/lib/constants';
import { formatHours } from '@/lib/utils';

export default function HomePage() {
  const user = getCurrentUser();
  if (!user) redirect('/sign-in');

  runAutoApprovals();

  const myDelivered = deliveredHoursForUser(user.id);
  const myCommitted = committedHoursForUser(user.id);
  const myRemaining = Math.max(0, HOURS_PER_PERSON - myDelivered - myCommitted);
  const open = getListings({ status: 'Open' }).slice(0, 4);

  // Things to do for me — keep this lightweight and inline.
  const myOpenListings = getDb()
    .prepare(`SELECT COUNT(*) AS c FROM listings WHERE requester_id = ? AND status IN ('Open','Filled','In Progress')`)
    .get(user.id) as { c: number };

  const offersAwaitingMe = getDb()
    .prepare(
      `SELECT COUNT(*) AS c FROM offers o
         JOIN listings l ON l.id = o.listing_id
        WHERE l.requester_id = ? AND o.status = 'pending_requester'`
    )
    .get(user.id) as { c: number };

  const approvalsForMe = isLineManager(user.id) ? pendingApprovalsForManager(user.id).length : 0;

  return (
    <>
      <AppHeader />
      <main className="container mx-auto max-w-6xl px-6 py-10 md:py-12">
        {/* Personal welcome */}
        <section className="grid gap-5 md:grid-cols-[1.4fr_1fr]">
          <div className="space-y-2">
            <p className="text-sm font-medium text-warmth-700">Good to see you</p>
            <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
              Welcome back, {user.name.split(' ')[0]}.
            </h1>
            <p className="max-w-xl text-muted-foreground">
              {(offersAwaitingMe.c + approvalsForMe) > 0
                ? 'A few things waiting for your attention, and some projects open right now.'
                : "Here's what's happening in the swap shop today."}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button size="lg" asChild className="shadow-soft">
                <Link href="/listings/new">
                  <Plus className="h-4 w-4" />
                  Create a listing
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/listings">
                  Browse open listings
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Your charity days card */}
          <Card className="border-warmth-200/70 bg-gradient-to-br from-warmth-50/80 to-card shadow-soft">
            <CardHeader className="pb-3">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-warmth-700">
                Your charity days
              </p>
              <CardTitle className="text-2xl">
                <span className="text-warmth-800">{myDelivered}</span>
                <span className="text-muted-foreground"> / {HOURS_PER_PERSON} hrs</span>
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Delivered this financial year
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Stacked bar: warmth = delivered, sage = committed, neutral = remaining */}
              <div
                className="relative flex h-2.5 w-full overflow-hidden rounded-full bg-muted"
                role="progressbar"
                aria-valuenow={myDelivered}
                aria-valuemin={0}
                aria-valuemax={HOURS_PER_PERSON}
                aria-label={`${myDelivered} hours delivered out of ${HOURS_PER_PERSON}`}
              >
                <div
                  className="h-full bg-gradient-to-r from-warmth-500 to-warmth-600"
                  style={{
                    width: `${Math.min(100, (myDelivered / HOURS_PER_PERSON) * 100)}%`,
                  }}
                />
                <div
                  className="h-full bg-gradient-to-r from-sage-400 to-sage-500"
                  style={{
                    width: `${Math.min(
                      100 - (myDelivered / HOURS_PER_PERSON) * 100,
                      (myCommitted / HOURS_PER_PERSON) * 100
                    )}%`,
                  }}
                />
              </div>
              <div className="grid grid-cols-3 gap-3 text-xs">
                <Stat label="Delivered" value={formatHours(myDelivered)} dotClass="bg-warmth-600" />
                <Stat label="Committed" value={formatHours(myCommitted)} dotClass="bg-sage-500" />
                <Stat label="Remaining" value={formatHours(myRemaining)} dotClass="bg-muted-foreground/30" />
              </div>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1 text-sm font-medium text-warmth-700 transition-all hover:gap-2"
              >
                Go to my dashboard <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </CardContent>
          </Card>
        </section>

        {/* Things to do — only renders if there's anything */}
        {(offersAwaitingMe.c + approvalsForMe + myOpenListings.c) > 0 && (
          <section className="mt-10">
            <h2 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
              For your attention
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {offersAwaitingMe.c > 0 && (
                <ActionCard
                  href="/dashboard"
                  icon={<Clock className="h-4 w-4" />}
                  title={`${offersAwaitingMe.c} ${offersAwaitingMe.c === 1 ? 'offer' : 'offers'} on your listings`}
                  desc="Accept or decline helpers who've offered their time."
                />
              )}
              {approvalsForMe > 0 && (
                <ActionCard
                  href="/approvals"
                  icon={<CheckCircle2 className="h-4 w-4" />}
                  title={`${approvalsForMe} pending ${approvalsForMe === 1 ? 'approval' : 'approvals'}`}
                  desc="Your direct reports are waiting on your sign-off."
                  tone="sage"
                />
              )}
              {myOpenListings.c > 0 && (
                <ActionCard
                  href="/dashboard"
                  icon={<Compass className="h-4 w-4" />}
                  title={`${myOpenListings.c} active ${myOpenListings.c === 1 ? 'listing' : 'listings'} of yours`}
                  desc="Track progress and confirm hours when they're done."
                />
              )}
            </div>
          </section>
        )}

        {/* Quick links */}
        <section className="mt-10 grid gap-4 md:grid-cols-3">
          <QuickLink
            href="/listings"
            icon={<Compass className="h-5 w-5" />}
            title="Browse listings"
            desc="See what colleagues need a hand with."
          />
          <QuickLink
            href="/listings/new"
            icon={<Plus className="h-5 w-5" />}
            title="Create a listing"
            desc="Got a community project? Get it on the board."
            highlight
          />
          <QuickLink
            href="/dashboard"
            icon={<LineChart className="h-5 w-5" />}
            title="My dashboard"
            desc="Track your hours, offers, and history."
          />
        </section>

        {/* Open right now */}
        <section className="mt-12">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Open right now</h2>
              <p className="text-sm text-muted-foreground">
                Projects taking offers — pick one that suits you.
              </p>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/listings">
                Browse all <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {open.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        </section>
      </main>
    </>
  );
}

function Stat({
  label,
  value,
  dotClass,
}: {
  label: string;
  value: string;
  dotClass: string;
}) {
  return (
    <div>
      <p className="flex items-center gap-1.5 text-muted-foreground">
        <span className={`inline-block h-1.5 w-1.5 rounded-full ${dotClass}`} />
        {label}
      </p>
      <p className="mt-0.5 font-semibold text-foreground">{value}</p>
    </div>
  );
}

function ActionCard({
  href,
  icon,
  title,
  desc,
  tone = 'warmth',
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  desc: string;
  tone?: 'warmth' | 'sage';
}) {
  return (
    <Link href={href} className="group block">
      <Card className="h-full border-border/70 transition-all hover:-translate-y-0.5 hover:shadow-lift">
        <CardContent className="p-5">
          <span
            className={
              tone === 'sage'
                ? 'inline-flex h-8 w-8 items-center justify-center rounded-full bg-sage-100 text-sage-700'
                : 'inline-flex h-8 w-8 items-center justify-center rounded-full bg-warmth-100 text-warmth-700'
            }
          >
            {icon}
          </span>
          <p className="mt-3 font-medium text-foreground">{title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
          <p
            className={
              tone === 'sage'
                ? 'mt-3 inline-flex items-center gap-1 text-sm font-medium text-sage-700 transition-all group-hover:gap-2'
                : 'mt-3 inline-flex items-center gap-1 text-sm font-medium text-warmth-700 transition-all group-hover:gap-2'
            }
          >
            Open <ArrowRight className="h-3.5 w-3.5" />
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}

function QuickLink({
  href,
  icon,
  title,
  desc,
  highlight,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  desc: string;
  highlight?: boolean;
}) {
  return (
    <Link href={href} className="group block">
      <Card className="h-full transition-all hover:-translate-y-0.5 hover:shadow-lift">
        <CardHeader className="flex flex-row items-center gap-3 space-y-0">
          <span
            className={
              highlight
                ? 'inline-flex h-10 w-10 items-center justify-center rounded-full bg-warmth-600 text-white shadow-soft'
                : 'inline-flex h-10 w-10 items-center justify-center rounded-full bg-warmth-100 text-warmth-700'
            }
          >
            {icon}
          </span>
          <CardTitle className="text-base">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{desc}</p>
          <p className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-warmth-700 transition-all group-hover:gap-2">
            Go <ArrowRight className="h-3.5 w-3.5" />
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
