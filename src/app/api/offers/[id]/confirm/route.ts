import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { getListing, getOffer } from '@/lib/queries';
import { isPast } from '@/lib/time';

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ error: 'not signed in' }, { status: 401 });

  const offer = getOffer(params.id);
  if (!offer) return NextResponse.json({ error: 'offer not found' }, { status: 404 });
  const listing = getListing(offer.listing_id);
  if (!listing) return NextResponse.json({ error: 'listing not found' }, { status: 404 });

  if (!isPast(listing.date)) {
    // also allow confirming on the day
    const today = new Date().toISOString().slice(0, 10);
    if (listing.date > today) {
      return NextResponse.json(
        { error: 'cannot confirm before the date' },
        { status: 400 }
      );
    }
  }

  const isHelper = offer.helper_id === user.id;
  const isRequester = listing.requester_id === user.id;
  if (!isHelper && !isRequester)
    return NextResponse.json({ error: 'not your offer to confirm' }, { status: 403 });

  if (
    !['approved', 'auto_approved', 'confirmed_helper', 'confirmed_requester'].includes(offer.status)
  ) {
    return NextResponse.json({ error: 'offer is not in a confirmable state' }, { status: 400 });
  }

  const now = new Date().toISOString();
  const db = getDb();

  if (isHelper && !offer.helper_confirmed_at) {
    db.prepare('UPDATE offers SET helper_confirmed_at = ? WHERE id = ?').run(now, offer.id);
  }
  if (isRequester && !offer.requester_confirmed_at) {
    db.prepare('UPDATE offers SET requester_confirmed_at = ? WHERE id = ?').run(now, offer.id);
  }

  // Re-read for new flags.
  const fresh = getOffer(offer.id)!;
  if (fresh.helper_confirmed_at && fresh.requester_confirmed_at) {
    db.prepare("UPDATE offers SET status = 'completed' WHERE id = ?").run(offer.id);
  } else if (fresh.helper_confirmed_at) {
    db.prepare("UPDATE offers SET status = 'confirmed_helper' WHERE id = ?").run(offer.id);
  } else if (fresh.requester_confirmed_at) {
    db.prepare("UPDATE offers SET status = 'confirmed_requester' WHERE id = ?").run(offer.id);
  }

  // If every accepted offer on this listing is completed, mark listing Completed.
  const remaining = db
    .prepare(
      `SELECT COUNT(*) AS c FROM offers
       WHERE listing_id = ?
         AND status IN ('approved','auto_approved','confirmed_helper','confirmed_requester')`
    )
    .get(listing.id) as { c: number };
  if (remaining.c === 0 && isPast(listing.date)) {
    db.prepare("UPDATE listings SET status = 'Completed' WHERE id = ?").run(listing.id);
  }

  return NextResponse.json({ ok: true });
}
