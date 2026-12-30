import { NextResponse } from 'next/server';
import { isAdminRequest, isSameOriginRequest } from '@/lib/admin-auth';
import { getAdminTreatmentVideos, type TreatmentVideo } from '@/lib/treatment-videos';
import { getPool } from '@/lib/db';

export const runtime = 'nodejs';
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

function detectVideoMime(buffer: Buffer) {
  if (buffer.length >= 12 && buffer.toString('ascii', 4, 8) === 'ftyp') return 'video/mp4';
  if (buffer.length >= 4 && buffer.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))) return 'video/webm';
  return null;
}

export async function GET() {
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to manage client videos.' }, { status: 401 });
  try {
    return NextResponse.json({ videos: await getAdminTreatmentVideos() }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Could not load videos. Apply migration 004_client_treatment_videos.sql.' }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to upload a client video.' }, { status: 401 });
  if (Number(request.headers.get('content-length') || 0) > MAX_VIDEO_BYTES + 2 * 1024 * 1024) return NextResponse.json({ error: 'The upload is too large. Videos must be 50 MB or smaller.' }, { status: 413 });
  let form: FormData;
  try { form = await request.formData(); } catch { return NextResponse.json({ error: 'The upload could not be read.' }, { status: 400 }); }
  const title = String(form.get('title') || '').trim();
  const treatment = String(form.get('treatment') || '').trim();
  const description = String(form.get('description') || '').trim();
  const consentConfirmed = form.get('consentConfirmed') === 'true';
  const published = form.get('published') === 'true' ? 1 : 0;
  const file = form.get('video');
  if (!title || title.length > 160 || !treatment || treatment.length > 120 || description.length > 2000) return NextResponse.json({ error: 'Add a title and treatment, and keep the description under 2,000 characters.' }, { status: 400 });
  if (!consentConfirmed) return NextResponse.json({ error: 'Confirm that the client approved public use of this video.' }, { status: 400 });
  if (!(file instanceof File) || file.size === 0) return NextResponse.json({ error: 'Choose an MP4 or WebM video.' }, { status: 400 });
  if (file.size > MAX_VIDEO_BYTES) return NextResponse.json({ error: 'Videos must be 50 MB or smaller.' }, { status: 413 });
  const videoData = Buffer.from(await file.arrayBuffer());
  const videoMime = detectVideoMime(videoData);
  if (!videoMime) return NextResponse.json({ error: 'The video file is not a valid MP4 or WebM.' }, { status: 415 });
  try {
    const [result] = await getPool().execute(
      'INSERT INTO client_treatment_videos (title, treatment, description, video_data, video_mime, original_filename, consent_confirmed, consented_at, published) VALUES (?, ?, ?, ?, ?, ?, 1, CURRENT_TIMESTAMP, ?)',
      [title, treatment, description || null, videoData, videoMime, file.name.slice(0, 255), published],
    );
    return NextResponse.json({ ok: true, id: (result as { insertId: number }).insertId }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Could not save the video. Check the database schema and server upload limit.' }, { status: 503 });
  }
}
