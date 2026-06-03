import { NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import { nanoid } from 'nanoid';
import { getCurrentUser } from '@/lib/auth';
import { UPLOADS_DIR } from '@/lib/paths';

export async function POST(req: Request) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ error: 'not signed in' }, { status: 401 });

  const form = await req.formData();
  const file = form.get('file');
  if (!file || !(file instanceof File))
    return NextResponse.json({ error: 'file required' }, { status: 400 });

  if (!file.type.startsWith('image/'))
    return NextResponse.json({ error: 'images only' }, { status: 400 });

  const max = 5 * 1024 * 1024;
  if (file.size > max)
    return NextResponse.json({ error: 'file too big (max 5MB)' }, { status: 400 });

  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

  // Best-effort extension; fall back to .img.
  const ext = (() => {
    const fromName = path.extname(file.name).toLowerCase();
    if (['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(fromName)) return fromName;
    const fromType = file.type.split('/')[1];
    return fromType ? `.${fromType}` : '.img';
  })();

  const filename = `${nanoid(10)}${ext}`;
  const buf = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), buf);

  return NextResponse.json({ url: `/uploads/${filename}` });
}
