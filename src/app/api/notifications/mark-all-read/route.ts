import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { markAllRead } from '@/lib/queries';

export async function POST() {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ error: 'not signed in' }, { status: 401 });
  markAllRead(user.id);
  return NextResponse.json({ ok: true });
}
