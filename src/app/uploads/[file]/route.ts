import { NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import { UPLOADS_DIR } from '@/lib/paths';

const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
};

export function GET(_req: Request, { params }: { params: { file: string } }) {
  // Block path traversal — only allow plain filenames.
  if (params.file.includes('/') || params.file.includes('..')) {
    return new NextResponse('Bad request', { status: 400 });
  }
  const full = path.join(UPLOADS_DIR, params.file);
  if (!fs.existsSync(full)) return new NextResponse('Not found', { status: 404 });
  const ext = path.extname(full).toLowerCase();
  const data = fs.readFileSync(full);
  return new NextResponse(data, {
    status: 200,
    headers: {
      'Content-Type': MIME[ext] ?? 'application/octet-stream',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
