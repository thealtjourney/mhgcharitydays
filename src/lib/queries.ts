import 'server-only';
import { getDb } from './db';
import type {
  Approval,
  Category,
  Listing,
  ListingStatus,
  Notification,
  Offer,
  OfferStatus,
  User,
} from './types';

// ── listings ─────────────────────────────────────────────────────────────────

export interface ListingFilters {
  category?: Category | 'all';
  date_from?: string;
  date_to?: string;
  location?: string;
  has_capacity?: boolean;
  status?: ListingStatus | 'all';
}

export function getListings(filters: ListingFilters = {}): Listing[] {
  const where: string[] = [];
  const params: Record<string, unknown> = {};
  if (filters.status && filters.status !== 'all') {
    where.push('l.status = @status');
    params.status = filters.status;
  }
  if (filters.category && filters.category !== 'all') {
    where.push('l.category = @category');
    params.category = filters.category;
  }
  if (filters.date_from) {
    where.push('l.date >= @date_from');
    params.date_from = filters.date_from;
  }
  if (filters.date_to) {
    where.push('l.date <= @date_to');
    params.date_to = filters.date_to;
  }
  if (filters.location) {
    where.push('(l.location LIKE @loc OR l.postcode LIKE @loc)');
    params.loc = `%${filters.location}%`;
  }
  const sql = `SELECT l.* FROM listings l ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY l.date ASC`;
  const rows = getDb().prepare(sql).all(params) as Listing[];
  if (filters.has_capacity) {
    return rows.filter((l) => helpersRemaining(l.id) > 0 && l.status === 'Open');
  }
  return rows;
}

export function getListing(id: string): Listing | null {
  return (getDb().prepare('SELECT * FROM listings WHERE id = ?').get(id) as Listing) ?? null;
}

export function helpersRemaining(listingId: string): number {
  const l = getListing(listingId);
  if (!l) return 0;
  const accepted = getDb()
    .prepare(
      `SELECT COUNT(*) AS c FROM offers
       WHERE listing_id = ?
       AND status IN ('awaiting_manager','approved','auto_approved','confirmed_helper','confirmed_requester','completed')`
    )
    .get(listingId) as { c: number };
  return Math.max(0, l.helpers_needed - accepted.c);
}

export function listingOffers(listingId: string): (Offer & { helper: User })[] {
  const rows = getDb()
    .prepare(
      `SELECT o.*, u.id as u_id, u.name as u_name, u.email as u_email, u.job_title as u_job, u.directorate as u_dir, u.manager_id as u_mgr, u.is_admin as u_admin, u.avatar_seed as u_seed
       FROM offers o JOIN users u ON u.id = o.helper_id
       WHERE o.listing_id = ?
       ORDER BY o.created_at ASC`
    )
    .all(listingId) as any[];
  return rows.map((r) => ({
    id: r.id,
    listing_id: r.listing_id,
    helper_id: r.helper_id,
    status: r.status,
    hours: r.hours,
    created_at: r.created_at,
    decided_at: r.decided_at,
    helper_confirmed_at: r.helper_confirmed_at,
    requester_confirmed_at: r.requester_confirmed_at,
    helper: {
      id: r.u_id,
      name: r.u_name,
      email: r.u_email,
      job_title: r.u_job,
      directorate: r.u_dir,
      manager_id: r.u_mgr,
      is_admin: r.u_admin,
      avatar_seed: r.u_seed,
    } as User,
  }));
}

// ── offers ───────────────────────────────────────────────────────────────────

export function getOffer(id: string): Offer | null {
  return (getDb().prepare('SELECT * FROM offers WHERE id = ?').get(id) as Offer) ?? null;
}

export function userOffers(userId: string): (Offer & { listing: Listing })[] {
  const rows = getDb()
    .prepare(
      `SELECT o.*, l.id as l_id, l.title as l_title, l.date as l_date, l.location as l_loc,
              l.duration_hours as l_dur, l.category as l_cat, l.status as l_status, l.photo_url as l_photo,
              l.requester_id as l_req, l.helpers_needed as l_helpers, l.description as l_desc,
              l.postcode as l_post, l.created_at as l_created
       FROM offers o JOIN listings l ON l.id = o.listing_id
       WHERE o.helper_id = ?
       ORDER BY l.date DESC`
    )
    .all(userId) as any[];
  return rows.map((r) => ({
    id: r.id,
    listing_id: r.listing_id,
    helper_id: r.helper_id,
    status: r.status,
    hours: r.hours,
    created_at: r.created_at,
    decided_at: r.decided_at,
    helper_confirmed_at: r.helper_confirmed_at,
    requester_confirmed_at: r.requester_confirmed_at,
    listing: {
      id: r.l_id,
      requester_id: r.l_req,
      title: r.l_title,
      description: r.l_desc,
      location: r.l_loc,
      postcode: r.l_post,
      date: r.l_date,
      helpers_needed: r.l_helpers,
      duration_hours: r.l_dur,
      category: r.l_cat,
      photo_url: r.l_photo,
      status: r.l_status,
      created_at: r.l_created,
    } as Listing,
  }));
}

// ── approvals ────────────────────────────────────────────────────────────────

export function pendingApprovalsForManager(managerId: string) {
  return getDb()
    .prepare(
      `SELECT a.*, o.listing_id, o.helper_id, o.hours, l.title as listing_title, l.date as listing_date,
              u.name as helper_name, u.job_title as helper_job
         FROM approvals a
         JOIN offers o ON o.id = a.offer_id
         JOIN listings l ON l.id = o.listing_id
         JOIN users u ON u.id = o.helper_id
        WHERE a.manager_id = ? AND a.status = 'pending'
        ORDER BY a.requested_at ASC`
    )
    .all(managerId) as Array<
    Approval & {
      listing_id: string;
      helper_id: string;
      hours: number;
      listing_title: string;
      listing_date: string;
      helper_name: string;
      helper_job: string;
    }
  >;
}

export function approvalForOffer(offerId: string): Approval | null {
  return (
    (getDb().prepare('SELECT * FROM approvals WHERE offer_id = ?').get(offerId) as Approval) ?? null
  );
}

export function stalledApprovals() {
  // pending and >= 5 working days old — handled in JS so we can use the working-day helper.
  return getDb()
    .prepare(
      `SELECT a.*, o.listing_id, l.title as listing_title, l.date as listing_date,
              uh.name as helper_name, um.name as manager_name
         FROM approvals a
         JOIN offers o ON o.id = a.offer_id
         JOIN listings l ON l.id = o.listing_id
         JOIN users uh ON uh.id = o.helper_id
         JOIN users um ON um.id = a.manager_id
        WHERE a.status = 'pending'
        ORDER BY a.requested_at ASC`
    )
    .all() as Array<
    Approval & {
      listing_id: string;
      listing_title: string;
      listing_date: string;
      helper_name: string;
      manager_name: string;
    }
  >;
}

// ── notifications ────────────────────────────────────────────────────────────

export function userNotifications(userId: string, limit = 30): Notification[] {
  return getDb()
    .prepare(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT ?'
    )
    .all(userId, limit) as Notification[];
}

export function unreadCount(userId: string): number {
  const row = getDb()
    .prepare('SELECT COUNT(*) AS c FROM notifications WHERE user_id = ? AND read = 0')
    .get(userId) as { c: number };
  return row.c;
}

export function markAllRead(userId: string) {
  getDb().prepare('UPDATE notifications SET read = 1 WHERE user_id = ?').run(userId);
}

export function markRead(id: string) {
  getDb().prepare('UPDATE notifications SET read = 1 WHERE id = ?').run(id);
}

// ── hours & metrics ──────────────────────────────────────────────────────────

const COUNTED_DELIVERED: OfferStatus[] = ['completed'];
const COUNTED_COMMITTED: OfferStatus[] = ['approved', 'auto_approved', 'confirmed_helper', 'confirmed_requester'];

function placeholders(n: number): string {
  return new Array(n).fill('?').join(',');
}

export function deliveredHoursForUser(userId: string): number {
  const row = getDb()
    .prepare(
      `SELECT COALESCE(SUM(hours), 0) AS h FROM offers WHERE helper_id = ? AND status IN (${placeholders(COUNTED_DELIVERED.length)})`
    )
    .get(userId, ...COUNTED_DELIVERED) as { h: number };
  return row.h;
}

export function committedHoursForUser(userId: string): number {
  const row = getDb()
    .prepare(
      `SELECT COALESCE(SUM(hours), 0) AS h FROM offers WHERE helper_id = ? AND status IN (${placeholders(COUNTED_COMMITTED.length)})`
    )
    .get(userId, ...COUNTED_COMMITTED) as { h: number };
  return row.h;
}

export function totalDeliveredHours(): number {
  const row = getDb()
    .prepare(
      `SELECT COALESCE(SUM(hours), 0) AS h FROM offers WHERE status IN (${placeholders(COUNTED_DELIVERED.length)})`
    )
    .get(...COUNTED_DELIVERED) as { h: number };
  return row.h;
}

export function totalCommittedHours(): number {
  const row = getDb()
    .prepare(
      `SELECT COALESCE(SUM(hours), 0) AS h FROM offers WHERE status IN (${placeholders(COUNTED_COMMITTED.length)})`
    )
    .get(...COUNTED_COMMITTED) as { h: number };
  return row.h;
}

export function completedListingsCount(): number {
  return (
    getDb().prepare("SELECT COUNT(*) AS c FROM listings WHERE status = 'Completed'").get() as {
      c: number;
    }
  ).c;
}

export function hoursByCategory(): Array<{ category: Category; hours: number }> {
  return getDb()
    .prepare(
      `SELECT l.category as category, COALESCE(SUM(o.hours),0) as hours
         FROM offers o JOIN listings l ON l.id = o.listing_id
        WHERE o.status = 'completed'
        GROUP BY l.category`
    )
    .all() as Array<{ category: Category; hours: number }>;
}

export function hoursByDirectorate(): Array<{ directorate: string; hours: number }> {
  return getDb()
    .prepare(
      `SELECT u.directorate as directorate, COALESCE(SUM(o.hours),0) as hours
         FROM offers o JOIN users u ON u.id = o.helper_id
        WHERE o.status = 'completed'
        GROUP BY u.directorate`
    )
    .all() as Array<{ directorate: string; hours: number }>;
}

export function activityHeatmap(): Array<{ date: string; hours: number }> {
  return getDb()
    .prepare(
      `SELECT l.date as date, COALESCE(SUM(o.hours),0) as hours
         FROM offers o JOIN listings l ON l.id = o.listing_id
        WHERE o.status = 'completed'
        GROUP BY l.date
        ORDER BY l.date ASC`
    )
    .all() as Array<{ date: string; hours: number }>;
}

export function allListingsAdmin(): Listing[] {
  return getDb().prepare('SELECT * FROM listings ORDER BY date DESC').all() as Listing[];
}

export function allOffersAdmin(): Offer[] {
  return getDb().prepare('SELECT * FROM offers ORDER BY created_at DESC').all() as Offer[];
}
