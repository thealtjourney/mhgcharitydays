import { NextResponse } from 'next/server';
import { nanoid } from 'nanoid';
import { getDb } from '@/lib/db';
import { getCurrentUser, getUser } from '@/lib/auth';
import { getOffer, getListing, helpersRemaining } from '@/lib/queries';
import { notify } from '@/lib/notifications';

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ error: 'not signed in' }, { status: 401 });

  const offer = getOffer(params.id);
  if (!offer) return NextResponse.json({ error: 'offer not found' }, { status: 404 });
  const listing = getListing(offer.listing_id);
  if (!listing) return NextResponse.json({ error: 'listing not found' }, { status: 404 });
  if (listing.requester_id !== user.id)
    return NextResponse.json({ error: 'only the requester can accept' }, { status: 403 });
  if (offer.status !== 'pending_requester')
    return NextResponse.json({ error: 'offer is not pending' }, { status: 400 });

  const now = new Date().toISOString();
  const helper = getUser(offer.helper_id);
  if (!helper) return NextResponse.json({ error: 'helper not found' }, { status: 404 });

  // Move offer to awaiting_manager (or auto-skip if helper has no manager).
  const managerId = helper.manager_id;
  if (managerId) {
    getDb()
      .prepare("UPDATE offers SET status = 'awaiting_manager', decided_at = ? WHERE id = ?")
      .run(now, offer.id);
    const approvalId = `a_${nanoid(8)}`;
    getDb()
      .prepare(
        `INSERT INTO approvals (id, offer_id, manager_id, status, requested_at) VALUES (?, ?, ?, 'pending', ?)`
      )
      .run(approvalId, offer.id, managerId, now);
    notify({
      userId: managerId,
      kind: 'approval_needed',
      payload: {
        offer_id: offer.id,
        helper_name: helper.name,
        listing_title: listing.title,
        listing_id: listing.id,
      },
      link: '/approvals',
    });
    notify({
      userId: helper.id,
      kind: 'offer_accepted',
      payload: { listing_title: listing.title, listing_id: listing.id },
      link: `/listings/${listing.id}`,
    });
  } else {
    // No manager — accept and approve directly.
    getDb()
      .prepare("UPDATE offers SET status = 'approved', decided_at = ? WHERE id = ?")
      .run(now, offer.id);
    notify({
      userId: helper.id,
      kind: 'approval_granted',
      payload: { listing_title: listing.title, listing_id: listing.id, auto: false },
      link: `/listings/${listing.id}`,
    });
  }

  // If the listing is now filled, flip it.
  const remaining = helpersRemaining(listing.id);
  if (remaining === 0 && listing.status === 'Open') {
    getDb().prepare("UPDATE listings SET status = 'Filled' WHERE id = ?").run(listing.id);
    notify({
      userId: listing.requester_id,
      kind: 'listing_filled',
      payload: { listing_id: listing.id, listing_title: listing.title },
      link: `/listings/${listing.id}`,
    });
  }

  return NextResponse.json({ ok: true });
}
