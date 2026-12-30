import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import type { RowDataPacket } from 'mysql2/promise';

export const runtime = 'nodejs';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) return new Response('Not found', { status: 404 });
  try {
    const [rows] = await getPool().execute<Array<RowDataPacket & { video_data: Buffer; video_mime: string }>>(
      'SELECT video_data, video_mime FROM client_treatment_videos WHERE id = ? AND published = 1 AND consent_confirmed = 1 LIMIT 1', [id],
    );
    const video = rows[0];
    if (!video) return new Response('Not found', { status: 404 });
    const size = video.video_data.length;
    const range = request.headers.get('range');
    const headers = new Headers({ 'Content-Type': video.video_mime, 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=300' });
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!match) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
      const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
      const end = match[1] ? Math.min(size - 1, match[2] ? Number(match[2]) : size - 1) : size - 1;
      if (start >= size || end < start) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
      const chunk = new Uint8Array(video.video_data.subarray(start, end + 1));
      headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
      headers.set('Content-Length', String(chunk.byteLength));
      return new Response(chunk, { status: 206, headers });
    }
    const body = new Uint8Array(video.video_data);
    headers.set('Content-Length', String(body.byteLength));
    return new Response(body, { headers });
  } catch {
    return NextResponse.json({ error: 'Could not load this video.' }, { status: 503 });
  }
}
