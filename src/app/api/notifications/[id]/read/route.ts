import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { markRead } from '@/lib/queries';

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ error: 'not signed in' }, { status: 401 });
  markRead(params.id);
  return NextResponse.json({ ok: true });
}
