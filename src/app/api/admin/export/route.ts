import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

function csvEscape(s: string | number | null | undefined): string {
  if (s === null || s === undefined) return '';
  const v = String(s);
  if (/[,"\n]/.test(v)) return `"${v.replace(/"/g, '""')}"`;
  return v;
}

export async function GET() {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ error: 'not signed in' }, { status: 401 });
  if (user.is_admin !== 1)
    return NextResponse.json({ error: 'admin only' }, { status: 403 });

  const rows = getDb()
    .prepare(
      `SELECT o.id as offer_id, l.id as listing_id, l.title as listing_title,
              l.date as listing_date, l.location, l.postcode, l.category,
              l.duration_hours, l.status as listing_status,
              o.status as offer_status, o.hours, o.created_at, o.decided_at,
              o.helper_confirmed_at, o.requester_confirmed_at,
              uh.name as helper_name, uh.directorate as helper_directorate,
              uh.job_title as helper_job,
              ur.name as requester_name, ur.directorate as requester_directorate
         FROM offers o
         JOIN listings l ON l.id = o.listing_id
         JOIN users uh ON uh.id = o.helper_id
         JOIN users ur ON ur.id = l.requester_id
        ORDER BY l.date DESC`
    )
    .all() as Array<Record<string, unknown>>;

  const headers = [
    'offer_id',
    'listing_id',
    'listing_title',
    'listing_date',
    'location',
    'postcode',
    'category',
    'duration_hours',
    'listing_status',
    'offer_status',
    'hours',
    'created_at',
    'decided_at',
    'helper_confirmed_at',
    'requester_confirmed_at',
    'helper_name',
    'helper_directorate',
    'helper_job',
    'requester_name',
    'requester_directorate',
  ];

  const lines = [headers.join(',')];
  for (const r of rows) {
    lines.push(headers.map((h) => csvEscape(r[h] as string | number | null)).join(','));
  }

  const filename = `mereside-charity-days-export-${new Date().toISOString().slice(0, 10)}.csv`;
  return new NextResponse(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}
