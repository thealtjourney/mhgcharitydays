import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Bell, BellRing, CalendarClock, Inbox, ShieldAlert, Sparkles, ThumbsDown, ThumbsUp, UserCheck } from 'lucide-react';
import { AppHeader } from '@/components/app-header';
import { Card, CardContent } from '@/components/ui/card';
import { getCurrentUser } from '@/lib/auth';
import { markAllRead, userNotifications } from '@/lib/queries';
import type { NotificationKind } from '@/lib/types';
import { cn } from '@/lib/utils';
import { format, parseISO, isToday, isYesterday, formatDistanceToNow } from 'date-fns';
import { kindLabel } from '@/components/notification-bell';
import { runAutoApprovals } from '@/lib/auto-approve';

const ICONS: Record<NotificationKind, React.ComponentType<{ className?: string }>> = {
  offer_received: Inbox,
  offer_accepted: ThumbsUp,
  offer_declined: ThumbsDown,
  approval_needed: UserCheck,
  approval_granted: ThumbsUp,
  approval_declined: ThumbsDown,
  approval_reminder: BellRing,
  auto_approved_admin: ShieldAlert,
  reminder_48h: CalendarClock,
  confirm_prompt: Sparkles,
  listing_filled: ThumbsUp,
  helper_withdrew: ThumbsDown,
};

function dayLabel(iso: string): string {
  const d = parseISO(iso);
  if (isToday(d)) return 'Today';
  if (isYesterday(d)) return 'Yesterday';
  return format(d, 'EEEE d MMMM');
}

export default function NotificationsPage() {
  const user = getCurrentUser();
  if (!user) redirect('/sign-in');
  runAutoApprovals();

  const notifications = userNotifications(user.id, 200);
  // Mark all read on view.
  markAllRead(user.id);

  // Group by day.
  const groups = new Map<string, typeof notifications>();
  for (const n of notifications) {
    const key = dayLabel(n.created_at);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(n);
  }

  return (
    <>
      <AppHeader />
      <main className="container mx-auto max-w-3xl px-6 py-10">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-warmth-100 text-warmth-700">
            <Bell className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Notifications</h1>
            <p className="text-sm text-muted-foreground">
              {notifications.length} {notifications.length === 1 ? 'item' : 'items'} total. All
              marked as read.
            </p>
          </div>
        </div>

        {notifications.length === 0 ? (
          <Card className="mt-8">
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              You haven't got any notifications yet.
            </CardContent>
          </Card>
        ) : (
          <div className="mt-8 space-y-8">
            {Array.from(groups.entries()).map(([day, items]) => (
              <section key={day}>
                <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {day}
                </h2>
                <Card>
                  <CardContent className="p-0">
                    <ul className="divide-y divide-border/60">
                      {items.map((n) => {
                        const payload = JSON.parse(n.payload || '{}') as Record<string, unknown>;
                        const Icon = ICONS[n.kind] ?? Bell;
                        return (
                          <li key={n.id}>
                            <Link
                              href={n.link ?? '#'}
                              className={cn(
                                'flex items-start gap-3 px-5 py-4 transition-colors hover:bg-muted/50'
                              )}
                            >
                              <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-warmth-100 text-warmth-700">
                                <Icon className="h-4 w-4" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm leading-snug text-foreground">{kindLabel(n.kind, payload)}</p>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                  {formatDistanceToNow(parseISO(n.created_at), { addSuffix: true })}
                                </p>
                              </div>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </CardContent>
                </Card>
              </section>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
