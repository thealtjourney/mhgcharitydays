import 'server-only';
import { getDb } from './db';
import { notify } from './notifications';
import { workingDaysBetween } from './time';
import type { Approval } from './types';

// On every server render this scans for pending approvals and applies two
// time-based rules:
//   1. >5 working days old → ensure a single "approval_reminder" notification
//      has been sent to the manager.
//   2. >=10 working days old → auto-approve: flip approval + offer status,
//      notify the helper and the admin.
//
// Both passes are idempotent: re-running a second time is a no-op. We use the
// notifications table as the "has this reminder been sent?" memory.

let lastRunAt = 0;
const THROTTLE_MS = 15_000; // don't re-scan on every component render in the same request burst

export function runAutoApprovals(now: Date = new Date()): void {
  if (Date.now() - lastRunAt < THROTTLE_MS) return;
  lastRunAt = Date.now();

  const db = getDb();
  const pending = db
    .prepare("SELECT * FROM approvals WHERE status = 'pending'")
    .all() as Approval[];

  for (const a of pending) {
    const requestedAt = new Date(a.requested_at);
    const workingDays = workingDaysBetween(requestedAt, now);

    if (workingDays >= 10) {
      // Auto-approve.
      const offer = db
        .prepare('SELECT * FROM offers WHERE id = ?')
        .get(a.offer_id) as { id: string; listing_id: string; helper_id: string } | undefined;
      if (!offer) continue;

      const listing = db
        .prepare('SELECT id, title, requester_id FROM listings WHERE id = ?')
        .get(offer.listing_id) as { id: string; title: string; requester_id: string } | undefined;

      db.prepare(
        `UPDATE approvals SET status = 'auto_approved', decided_at = ?, notes = ? WHERE id = ?`
      ).run(
        now.toISOString(),
        'Auto-approved after 10 working days without manager response.',
        a.id
      );
      db.prepare("UPDATE offers SET status = 'auto_approved', decided_at = ? WHERE id = ?").run(
        now.toISOString(),
        offer.id
      );

      // Notify helper, requester, and the admin (whoever is_admin=1).
      notify({
        userId: offer.helper_id,
        kind: 'approval_granted',
        payload: {
          offer_id: offer.id,
          listing_title: listing?.title ?? 'a listing',
          listing_id: offer.listing_id,
          auto: true,
        },
        link: `/listings/${offer.listing_id}`,
      });
      if (listing) {
        notify({
          userId: listing.requester_id,
          kind: 'approval_granted',
          payload: { listing_title: listing.title, listing_id: listing.id, auto: true },
          link: `/listings/${listing.id}`,
        });
      }
      const admin = db.prepare('SELECT id FROM users WHERE is_admin = 1').get() as
        | { id: string }
        | undefined;
      if (admin) {
        notify({
          userId: admin.id,
          kind: 'auto_approved_admin',
          payload: {
            offer_id: offer.id,
            listing_title: listing?.title ?? '',
            listing_id: offer.listing_id,
          },
          link: '/admin',
        });
      }
      continue;
    }

    if (workingDays >= 5) {
      // Ensure a single reminder notification.
      const existing = db
        .prepare(
          `SELECT id FROM notifications
           WHERE user_id = ? AND kind = 'approval_reminder'
             AND json_extract(payload, '$.approval_id') = ?`
        )
        .get(a.manager_id, a.id) as { id: string } | undefined;
      if (existing) continue;

      const offer = db
        .prepare('SELECT listing_id, helper_id FROM offers WHERE id = ?')
        .get(a.offer_id) as { listing_id: string; helper_id: string } | undefined;
      if (!offer) continue;
      const listing = db
        .prepare('SELECT title FROM listings WHERE id = ?')
        .get(offer.listing_id) as { title: string } | undefined;
      const helper = db
        .prepare('SELECT name FROM users WHERE id = ?')
        .get(offer.helper_id) as { name: string } | undefined;

      notify({
        userId: a.manager_id,
        kind: 'approval_reminder',
        payload: {
          approval_id: a.id,
          offer_id: a.offer_id,
          listing_title: listing?.title ?? '',
          helper_name: helper?.name ?? '',
          working_days: workingDays,
        },
        link: '/approvals',
      });
    }
  }
}
