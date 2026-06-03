import { NextResponse } from 'next/server';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { getDb } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { CATEGORIES } from '@/lib/types';
import type { Category } from '@/lib/types';

const Schema = z.object({
  title: z.string().min(3).max(140),
  description: z.string().min(10).max(2000),
  location: z.string().min(2).max(160),
  postcode: z.string().max(20).nullable().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  helpers_needed: z.number().int().min(1).max(10),
  duration_hours: z.union([z.literal(3.5), z.literal(7)]),
  category: z.enum(CATEGORIES as unknown as [Category, ...Category[]]),
  photo_url: z.string().nullable().optional(),
});

export async function POST(req: Request) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ error: 'not signed in' }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues.map((i) => i.message).join(', ') },
      { status: 400 }
    );
  }
  const id = `l_${nanoid(8)}`;
  const data = parsed.data;
  getDb()
    .prepare(
      `INSERT INTO listings (id, requester_id, title, description, location, postcode, date,
        helpers_needed, duration_hours, category, photo_url, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Open', ?)`
    )
    .run(
      id,
      user.id,
      data.title,
      data.description,
      data.location,
      data.postcode ?? null,
      data.date,
      data.helpers_needed,
      data.duration_hours,
      data.category,
      data.photo_url ?? null,
      new Date().toISOString()
    );
  return NextResponse.json({ id });
}
