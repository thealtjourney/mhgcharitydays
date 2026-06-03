import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { notify } from '@/lib/notifications';
import type { Approval, Offer } from '@/lib/types';

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ error: 'not signed in' }, { status: 401 });

  const db = getDb();
  const a = db.prepare('SELECT * FROM approvals WHERE id = ?').get(params.id) as Approval | undefined;
  if (!a) return NextResponse.json({ error: 'approval not found' }, { status: 404 });
  if (a.manager_id !== user.id && user.is_admin !== 1)
    return NextResponse.json({ error: 'not your approval' }, { status: 403 });
  if (a.status !== 'pending')
    return NextResponse.json({ error: 'already decided' }, { status: 400 });

  const offer = db.prepare('SELECT * FROM offers WHERE id = ?').get(a.offer_id) as Offer | undefined;
  if (!offer) return NextResponse.json({ error: 'offer not found' }, { status: 404 });

  const listing = db
    .prepare('SELECT id, title, requester_id FROM listings WHERE id = ?')
    .get(offer.listing_id) as { id: string; title: string; requester_id: string } | undefined;

  const now = new Date().toISOString();
  db.prepare("UPDATE approvals SET status = 'approved', decided_at = ? WHERE id = ?").run(now, a.id);
  db.prepare("UPDATE offers SET status = 'approved', decided_at = ? WHERE id = ?").run(now, offer.id);

  notify({
    userId: offer.helper_id,
    kind: 'approval_granted',
    payload: { listing_title: listing?.title ?? '', listing_id: offer.listing_id, auto: false },
    link: `/listings/${offer.listing_id}`,
  });
  if (listing) {
    notify({
      userId: listing.requester_id,
      kind: 'approval_granted',
      payload: { listing_title: listing.title, listing_id: listing.id, auto: false },
      link: `/listings/${listing.id}`,
    });
  }

  return NextResponse.json({ ok: true });
}
