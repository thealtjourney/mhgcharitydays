'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, CheckCheck, CalendarClock, ThumbsUp, ThumbsDown, UserCheck, ShieldAlert, Sparkles, Inbox, BellRing } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import type { Notification, NotificationKind } from '@/lib/types';
import { formatDistanceToNow, parseISO } from 'date-fns';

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

function kindLabel(kind: NotificationKind, payload: Record<string, unknown>): string {
  switch (kind) {
    case 'offer_received':
      return `${payload.helper_name ?? 'Someone'} offered to help with "${payload.listing_title ?? 'your listing'}"`;
    case 'offer_accepted':
      return `Your offer on "${payload.listing_title ?? 'a listing'}" was accepted`;
    case 'offer_declined':
      return `Your offer on "${payload.listing_title ?? 'a listing'}" was declined`;
    case 'approval_needed':
      return `${payload.helper_name ?? 'A team member'} needs approval for "${payload.listing_title ?? 'a listing'}"`;
    case 'approval_granted':
      return payload.auto
        ? `Auto-approved: "${payload.listing_title ?? 'a listing'}" after 10 working days`
        : `Manager approved your offer on "${payload.listing_title ?? 'a listing'}"`;
    case 'approval_declined':
      return `Manager declined your offer on "${payload.listing_title ?? 'a listing'}"`;
    case 'approval_reminder':
      return `Reminder: ${payload.helper_name ?? 'a team member'} is still awaiting approval`;
    case 'auto_approved_admin':
      return `Auto-approved: ${payload.helper_name ?? 'someone'} on "${payload.listing_title ?? 'a listing'}"`;
    case 'reminder_48h':
      return `48-hour reminder: "${payload.listing_title ?? 'a listing'}"`;
    case 'confirm_prompt':
      return `Please confirm "${payload.listing_title ?? 'a listing'}" went ahead`;
    case 'listing_filled':
      return `Your listing "${payload.listing_title ?? ''}" is now filled`;
    case 'helper_withdrew':
      return `${payload.helper_name ?? 'A helper'} withdrew from "${payload.listing_title ?? 'your listing'}"`;
  }
}

export function NotificationBell({
  notifications,
  unread,
}: {
  notifications: Notification[];
  unread: number;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);

  async function markAllRead() {
    await fetch('/api/notifications/mark-all-read', { method: 'POST' });
    router.refresh();
  }

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (next && unread > 0) {
      // mark all as read when opening
      void markAllRead();
    }
  }

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Notifications"
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-transparent text-foreground/80 transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute right-1 top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-warmth-600 px-1 text-[10px] font-semibold text-white">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 p-0">
        <div className="flex items-center justify-between px-4 pt-4 pb-3">
          <div>
            <p className="text-sm font-semibold">Notifications</p>
            <p className="text-xs text-muted-foreground">
              {unread > 0 ? `${unread} unread` : 'You’re all caught up'}
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={markAllRead} className="text-xs">
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all read
          </Button>
        </div>
        <Separator />
        <div className="max-h-[420px] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-muted-foreground">
              Nothing here yet.
            </div>
          ) : (
            <ul className="divide-y divide-border/60">
              {notifications.map((n) => {
                const payload = JSON.parse(n.payload || '{}') as Record<string, unknown>;
                const Icon = ICONS[n.kind] ?? Bell;
                return (
                  <li key={n.id}>
                    <Link
                      href={n.link ?? '#'}
                      onClick={() => setOpen(false)}
                      className={cn(
                        'flex gap-3 px-4 py-3 transition-colors hover:bg-muted/60',
                        n.read === 0 && 'bg-warmth-50/60'
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                          n.read === 0 ? 'bg-warmth-100 text-warmth-700' : 'bg-muted text-muted-foreground'
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm leading-snug text-foreground">{kindLabel(n.kind, payload)}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {formatDistanceToNow(parseISO(n.created_at), { addSuffix: true })}
                        </p>
                      </div>
                      {n.read === 0 && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-warmth-600" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <Separator />
        <div className="p-2">
          <Button variant="ghost" size="sm" className="w-full justify-center text-xs" asChild>
            <Link href="/notifications" onClick={() => setOpen(false)}>
              View all notifications
            </Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export { kindLabel };
