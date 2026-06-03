import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUser, getUser } from '@/lib/auth';
import { getListing, getOffer, helpersRemaining } from '@/lib/queries';
import { hoursUntil } from '@/lib/time';
import { notify } from '@/lib/notifications';

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ error: 'not signed in' }, { status: 401 });

  const offer = getOffer(params.id);
  if (!offer) return NextResponse.json({ error: 'offer not found' }, { status: 404 });
  if (offer.helper_id !== user.id)
    return NextResponse.json({ error: 'you can only withdraw your own offer' }, { status: 403 });

  const listing = getListing(offer.listing_id);
  if (!listing) return NextResponse.json({ error: 'listing not found' }, { status: 404 });

  if (hoursUntil(listing.date) < 48) {
    return NextResponse.json(
      { error: 'too late to withdraw — less than 48 hours to go' },
      { status: 400 }
    );
  }
  if (['withdrawn', 'completed', 'declined_manager', 'declined_requester'].includes(offer.status)) {
    return NextResponse.json({ error: 'cannot withdraw this offer' }, { status: 400 });
  }

  const now = new Date().toISOString();
  getDb()
    .prepare("UPDATE offers SET status = 'withdrawn', decided_at = ? WHERE id = ?")
    .run(now, offer.id);

  // Cancel any pending approval row so it doesn't show up.
  getDb()
    .prepare("UPDATE approvals SET status = 'declined', decided_at = ?, notes = 'Helper withdrew offer' WHERE offer_id = ? AND status = 'pending'")
    .run(now, offer.id);

  notify({
    userId: listing.requester_id,
    kind: 'helper_withdrew',
    payload: { listing_id: listing.id, listing_title: listing.title, helper_name: user.name },
    link: `/listings/${listing.id}`,
  });

  // If the listing was Filled, reopen it.
  const remaining = helpersRemaining(listing.id);
  if (listing.status === 'Filled' && remaining > 0) {
    getDb().prepare("UPDATE listings SET status = 'Open' WHERE id = ?").run(listing.id);
  }

  return NextResponse.json({ ok: true });
}
