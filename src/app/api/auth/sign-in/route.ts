import { NextResponse } from 'next/server';
import { setSessionUserId } from '@/lib/session';
import { getUser } from '@/lib/auth';

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { userId?: string } | null;
  if (!body?.userId) return NextResponse.json({ error: 'userId required' }, { status: 400 });
  const user = getUser(body.userId);
  if (!user) return NextResponse.json({ error: 'unknown user' }, { status: 404 });
  setSessionUserId(user.id);
  return NextResponse.json({ ok: true, user: { id: user.id, name: user.name } });
}
