import { NextResponse } from 'next/server';
import { getPool, type GalleryCase } from '@/lib/db';

export const runtime = 'nodejs';
type RouteContext = { params: Promise<{ id: string; side: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { id: rawId, side } = await params;
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1 || (side !== 'before' && side !== 'after')) return new NextResponse(null, { status: 404 });
  try {
    const column = side === 'before' ? 'before_image' : 'after_image';
    const mimeColumn = side === 'before' ? 'before_mime' : 'after_mime';
    const [rows] = await getPool().execute<GalleryCase[]>(
      `SELECT ${column}, ${mimeColumn} FROM before_after_cases WHERE id = ? AND published = 1 LIMIT 1`,
      [id],
    );
    const row = rows[0];
    const image = row?.[column];
    const mime = row?.[mimeColumn];
    if (!image || !mime) return new NextResponse(null, { status: 404 });
    return new NextResponse(new Uint8Array(image), { headers: { 'Content-Type': mime, 'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600', 'X-Content-Type-Options': 'nosniff' } });
  } catch {
    return new NextResponse(null, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
