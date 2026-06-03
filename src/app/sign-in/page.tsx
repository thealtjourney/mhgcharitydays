import { redirect } from 'next/navigation';
import { Heart, Plus, ArrowRight } from 'lucide-react';
import { getCurrentUser, listUsers } from '@/lib/auth';
import { Wordmark } from '@/components/wordmark';
import { HoursGauge } from '@/components/hours-gauge';
import { SignInForm } from './sign-in-form';
import {
  completedListingsCount,
  totalCommittedHours,
  totalDeliveredHours,
} from '@/lib/queries';
import { financialYearBounds } from '@/lib/time';
import { ANNUAL_POTENTIAL, STAFF_COUNT, HOURS_PER_PERSON } from '@/lib/constants';

export default function SignInPage() {
  if (getCurrentUser()) redirect('/');
  const users = listUsers();

  const delivered = totalDeliveredHours();
  const committed = totalCommittedHours();
  const completed = completedListingsCount();
  const fy = financialYearBounds();

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-warmth">
      <div className="container relative z-10 mx-auto max-w-6xl px-6 py-10 md:py-14">
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <Wordmark />
          <p className="inline-flex items-center gap-2 rounded-full border border-warmth-200/80 bg-card/70 px-3 py-1 text-xs font-medium uppercase tracking-wider text-warmth-800 backdrop-blur-sm">
            <Heart className="h-3.5 w-3.5" />
            Prototype · for ELT review
          </p>
        </div>

        {/* Hero — gauge + ambition */}
        <section className="relative mt-8 overflow-hidden rounded-3xl border border-warmth-200/70 bg-gradient-to-br from-warmth-50 via-card to-sage-50/30 shadow-lift">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-warmth-200/40 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-sage-200/40 blur-3xl"
          />

          <div className="relative grid items-center gap-10 p-8 md:grid-cols-[1.1fr_auto] md:gap-12 md:p-12 lg:p-16">
            {/* Text */}
            <div className="space-y-6">
              <p className="text-sm font-medium text-warmth-700">
                Mereside charity days · FY {fy.label}
              </p>
              <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight md:text-5xl lg:text-[3.5rem]">
                Two charity days.
                <br />
                <span className="text-warmth-700">
                  {STAFF_COUNT.toLocaleString()} colleagues.
                </span>
                <br />
                Imagine the impact.
              </h1>
              <p className="max-w-md text-base leading-relaxed text-muted-foreground md:text-lg">
                Every Mereside colleague has {HOURS_PER_PERSON} hours a year to spend on social good.
                Together that's{' '}
                <span className="font-semibold text-foreground">
                  {ANNUAL_POTENTIAL.toLocaleString()} hours
                </span>{' '}
                of help we could give the communities we serve. Here's where we are.
              </p>
            </div>

            {/* Gauge */}
            <div className="flex justify-center md:justify-end">
              <HoursGauge
                delivered={delivered}
                committed={committed}
                max={ANNUAL_POTENTIAL}
              />
            </div>
          </div>

          {/* Footer band */}
          <div className="relative border-t border-warmth-200/60 bg-white/60 px-8 py-4 backdrop-blur-sm md:px-12 lg:px-16">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm">
              <div className="flex items-center gap-5 text-muted-foreground">
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-warmth-600" />
                  <span className="font-semibold text-foreground">{delivered}</span> delivered
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-sage-500" />
                  <span className="font-semibold text-foreground">{committed}</span> committed
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-muted-foreground/30" />
                  <span className="font-semibold text-foreground">
                    {(ANNUAL_POTENTIAL - delivered - committed).toLocaleString()}
                  </span>{' '}
                  still ours to give
                </span>
              </div>
              <p className="text-muted-foreground">
                Across{' '}
                <span className="font-semibold text-foreground">{completed}</span>{' '}
                completed {completed === 1 ? 'project' : 'projects'} so far.
              </p>
            </div>
          </div>
        </section>

        {/* Sign-in card */}
        <section className="mt-10 grid items-start gap-6 md:grid-cols-[1.4fr_1fr]">
          <div className="space-y-3">
            <h2 className="text-2xl font-semibold tracking-tight">Pick a colleague to sign in as.</h2>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              This is a prototype, so there's no password — just pick a teammate to see the app from
              their perspective. Sign out from the top-right at any time to switch.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2 text-xs text-muted-foreground">
              <span className="rounded-full border border-border/60 bg-card/60 px-2.5 py-1 font-medium text-foreground">
                Aisha Okafor
              </span>
              <span>for a typical staff view</span>
              <span className="mx-1 text-muted-foreground/60">·</span>
              <span className="rounded-full border border-border/60 bg-card/60 px-2.5 py-1 font-medium text-foreground">
                David Whitcombe
              </span>
              <span>for the approval flow</span>
              <span className="mx-1 text-muted-foreground/60">·</span>
              <span className="rounded-full border border-border/60 bg-card/60 px-2.5 py-1 font-medium text-foreground">
                Jen Brookes
              </span>
              <span>for admin</span>
            </div>
          </div>

          <div className="rounded-2xl border border-border/70 bg-card/95 p-7 shadow-lift backdrop-blur">
            <h3 className="text-lg font-semibold tracking-tight">Sign in</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Choose any teammate to continue.
            </p>
            <div className="mt-5">
              <SignInForm users={users} defaultUserId="u_aisha" />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
