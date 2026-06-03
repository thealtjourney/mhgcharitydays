import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { notify } from '@/lib/notifications';
import type { Approval, Offer } from '@/lib/types';

// Admin-only: force-approve a stalled approval (mirrors auto-approve, with an audit note).
export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ error: 'not signed in' }, { status: 401 });
  if (user.is_admin !== 1)
    return NextResponse.json({ error: 'admin only' }, { status: 403 });

  const db = getDb();
  const a = db.prepare('SELECT * FROM approvals WHERE id = ?').get(params.id) as Approval | undefined;
  if (!a) return NextResponse.json({ error: 'approval not found' }, { status: 404 });
  if (a.status !== 'pending')
    return NextResponse.json({ error: 'already decided' }, { status: 400 });

  const offer = db.prepare('SELECT * FROM offers WHERE id = ?').get(a.offer_id) as Offer | undefined;
  if (!offer) return NextResponse.json({ error: 'offer not found' }, { status: 404 });
  const listing = db
    .prepare('SELECT id, title FROM listings WHERE id = ?')
    .get(offer.listing_id) as { id: string; title: string } | undefined;

  const now = new Date().toISOString();
  const note = `Admin override by ${user.name}.`;
  db.prepare("UPDATE approvals SET status = 'approved', decided_at = ?, notes = ? WHERE id = ?")
    .run(now, note, a.id);
  db.prepare("UPDATE offers SET status = 'approved', decided_at = ? WHERE id = ?").run(now, offer.id);

  notify({
    userId: offer.helper_id,
    kind: 'approval_granted',
    payload: { listing_title: listing?.title ?? '', listing_id: offer.listing_id, override: true },
    link: `/listings/${offer.listing_id}`,
  });

  return NextResponse.json({ ok: true });
}
