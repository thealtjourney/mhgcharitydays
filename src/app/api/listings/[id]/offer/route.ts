import { NextResponse } from 'next/server';
import { nanoid } from 'nanoid';
import { getDb } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { getListing } from '@/lib/queries';
import { notify } from '@/lib/notifications';

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ error: 'not signed in' }, { status: 401 });
  const listing = getListing(params.id);
  if (!listing) return NextResponse.json({ error: 'not found' }, { status: 404 });
  if (listing.status !== 'Open')
    return NextResponse.json({ error: 'listing is not open' }, { status: 400 });
  if (listing.requester_id === user.id)
    return NextResponse.json({ error: 'cannot offer on your own listing' }, { status: 400 });

  const existing = getDb()
    .prepare('SELECT id FROM offers WHERE listing_id = ? AND helper_id = ?')
    .get(listing.id, user.id) as { id: string } | undefined;
  if (existing)
    return NextResponse.json({ error: 'you already have an offer here' }, { status: 400 });

  const id = `o_${nanoid(8)}`;
  getDb()
    .prepare(
      `INSERT INTO offers (id, listing_id, helper_id, status, hours, created_at)
       VALUES (?, ?, ?, 'pending_requester', ?, ?)`
    )
    .run(id, listing.id, user.id, listing.duration_hours, new Date().toISOString());

  notify({
    userId: listing.requester_id,
    kind: 'offer_received',
    payload: {
      listing_id: listing.id,
      listing_title: listing.title,
      helper_name: user.name,
      offer_id: id,
    },
    link: `/listings/${listing.id}`,
  });

  return NextResponse.json({ id });
}
