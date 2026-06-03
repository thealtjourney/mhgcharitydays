import { redirect } from 'next/navigation';
import Link from 'next/link';
import { BellRing, ShieldCheck, AlertTriangle } from 'lucide-react';
import { AppHeader } from '@/components/app-header';
import { Card, CardContent } from '@/components/ui/card';
import { PersonAvatar } from '@/components/ui/avatar';
import { getCurrentUser, getUser, isLineManager } from '@/lib/auth';
import { pendingApprovalsForManager } from '@/lib/queries';
import { workingDaysBetween, formatDate } from '@/lib/time';
import { formatHours } from '@/lib/utils';
import { runAutoApprovals } from '@/lib/auto-approve';
import { ApprovalActions } from './actions';

export default function ApprovalsPage() {
  const user = getCurrentUser();
  if (!user) redirect('/sign-in');
  if (!isLineManager(user.id) && user.is_admin !== 1) redirect('/dashboard');
  runAutoApprovals();

  const items = pendingApprovalsForManager(user.id);
  const now = new Date();
  const stalled = items.filter((i) => workingDaysBetween(new Date(i.requested_at), now) >= 5);

  return (
    <>
      <AppHeader />
      <main className="container mx-auto max-w-4xl px-6 py-10">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Approvals</h1>
          <p className="text-muted-foreground">
            Your team's offers awaiting your decision. Anything older than 10 working days
            auto-approves.
          </p>
        </div>

        {stalled.length > 0 && (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
            <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-100">
              <AlertTriangle className="h-4 w-4" />
            </span>
            <div>
              <p className="font-semibold">
                {stalled.length} {stalled.length === 1 ? 'item' : 'items'} need your attention soon
              </p>
              <p className="text-xs">
                These have been pending for more than 5 working days. If you don't respond within 10
                working days they'll be auto-approved and an admin will be notified.
              </p>
            </div>
          </div>
        )}

        <div className="mt-6 space-y-4">
          {items.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center gap-3 py-14 text-center">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-sage-100 text-sage-700">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <p className="text-base font-medium">You're all caught up.</p>
                <p className="text-sm text-muted-foreground">
                  No pending approvals from your direct reports.
                </p>
              </CardContent>
            </Card>
          ) : (
            items.map((a) => {
              const helper = getUser(a.helper_id)!;
              const days = workingDaysBetween(new Date(a.requested_at), now);
              const isStalled = days >= 5;
              return (
                <Card key={a.id} className={isStalled ? 'border-amber-200' : ''}>
                  <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
                    <div className="flex flex-1 items-start gap-4">
                      <PersonAvatar
                        name={helper.name}
                        seed={helper.avatar_seed}
                        size="lg"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">
                          {helper.name}{' '}
                          <span className="font-normal text-muted-foreground">
                            · {helper.job_title}
                          </span>
                        </p>
                        <p className="mt-1 text-sm text-foreground/90">
                          Wants to spend{' '}
                          <span className="font-medium">{formatHours(a.hours)}</span> on{' '}
                          <Link
                            href={`/listings/${a.listing_id}`}
                            className="font-medium text-warmth-700 hover:underline"
                          >
                            {a.listing_title}
                          </Link>
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Date: {formatDate(a.listing_date)} · Requested {days} working{' '}
                          {days === 1 ? 'day' : 'days'} ago
                          {isStalled && (
                            <span className="ml-1.5 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                              <BellRing className="h-2.5 w-2.5" /> Reminder sent
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    <ApprovalActions approvalId={a.id} />
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </main>
    </>
  );
}
