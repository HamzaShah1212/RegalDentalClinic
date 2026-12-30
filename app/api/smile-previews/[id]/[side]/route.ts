import { NextResponse } from 'next/server';
import { getPool, type SmilePreview } from '@/lib/db';

export const runtime = 'nodejs';
type RouteContext = { params: Promise<{ id: string; side: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { id: rawId, side } = await params;
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1 || (side !== 'before' && side !== 'after')) return new NextResponse(null, { status: 404 });
  try {
    const imageColumn = side === 'before' ? 'before_image' : 'after_image';
    const mimeColumn = side === 'before' ? 'before_mime' : 'after_mime';
    const [rows] = await getPool().execute<SmilePreview[]>(
      `SELECT ${imageColumn}, ${mimeColumn} FROM smile_previews WHERE id = ? AND is_active = 1 LIMIT 1`,
      [id],
    );
    const image = rows[0]?.[imageColumn];
    const mime = rows[0]?.[mimeColumn];
    if (!image || !mime) return new NextResponse(null, { status: 404 });
    return new NextResponse(new Uint8Array(image), { headers: { 'Content-Type': mime, 'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600', 'X-Content-Type-Options': 'nosniff' } });
  } catch {
    return new NextResponse(null, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
