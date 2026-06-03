import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { getListing, getOffer } from '@/lib/queries';
import { notify } from '@/lib/notifications';

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ error: 'not signed in' }, { status: 401 });

  const offer = getOffer(params.id);
  if (!offer) return NextResponse.json({ error: 'offer not found' }, { status: 404 });
  const listing = getListing(offer.listing_id);
  if (!listing) return NextResponse.json({ error: 'listing not found' }, { status: 404 });
  if (listing.requester_id !== user.id)
    return NextResponse.json({ error: 'only the requester can decline' }, { status: 403 });
  if (offer.status !== 'pending_requester')
    return NextResponse.json({ error: 'offer is not pending' }, { status: 400 });

  const now = new Date().toISOString();
  getDb()
    .prepare("UPDATE offers SET status = 'declined_requester', decided_at = ? WHERE id = ?")
    .run(now, offer.id);

  notify({
    userId: offer.helper_id,
    kind: 'offer_declined',
    payload: { listing_id: listing.id, listing_title: listing.title },
    link: `/listings/${listing.id}`,
  });

  return NextResponse.json({ ok: true });
}
