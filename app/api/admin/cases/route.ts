import { NextResponse } from 'next/server';
import { isAdminRequest, isSameOriginRequest } from '@/lib/admin-auth';
import { getAdminCases, getPool } from '@/lib/db';

export const runtime = 'nodejs';

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

function detectImageMime(buffer: Buffer) {
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'image/png';
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

export async function GET() {
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to manage cases.' }, { status: 401 });
  try {
    return NextResponse.json({ cases: await getAdminCases() }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Could not read cases from MySQL. Check the database setup.' }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to add a case.' }, { status: 401 });
  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > 17 * 1024 * 1024) return NextResponse.json({ error: 'The upload is too large.' }, { status: 413 });

  let form: FormData;
  try { form = await request.formData(); } catch { return NextResponse.json({ error: 'The form could not be read.' }, { status: 400 }); }
  const title = String(form.get('title') || '').trim();
  const treatment = String(form.get('treatment') || '').trim();
  const summary = String(form.get('summary') || '').trim();
  const consentConfirmed = form.get('consentConfirmed') === 'true';
  const beforeFile = form.get('beforeImage');
  const afterFile = form.get('afterImage');
  if (!title || title.length > 160 || !treatment || treatment.length > 120 || !summary || summary.length > 2000) {
    return NextResponse.json({ error: 'Add a title, treatment, and summary within the field limits.' }, { status: 400 });
  }
  if (!(beforeFile instanceof File) || !(afterFile instanceof File) || beforeFile.size === 0 || afterFile.size === 0) {
    return NextResponse.json({ error: 'Choose both before and after images.' }, { status: 400 });
  }
  if (beforeFile.size > MAX_IMAGE_BYTES || afterFile.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: 'Each image must be 8 MB or smaller.' }, { status: 413 });
  }

  const beforeImage = Buffer.from(await beforeFile.arrayBuffer());
  const afterImage = Buffer.from(await afterFile.arrayBuffer());
  const beforeMime = detectImageMime(beforeImage);
  const afterMime = detectImageMime(afterImage);
  if (!beforeMime || !afterMime) return NextResponse.json({ error: 'Use JPEG, PNG, or WebP image files.' }, { status: 415 });
  if (!consentConfirmed) return NextResponse.json({ error: 'Confirm patient permission before saving these photos.' }, { status: 400 });

  try {
    const published = form.get('published') === 'true' ? 1 : 0;
    const [result] = await getPool().execute(
      'INSERT INTO before_after_cases (title, treatment, summary, before_image, before_mime, after_image, after_mime, consent_confirmed, consented_at, published) VALUES (?, ?, ?, ?, ?, ?, ?, 1, CURRENT_TIMESTAMP, ?)',
      [title, treatment, summary, beforeImage, beforeMime, afterImage, afterMime, published],
    );
    return NextResponse.json({ ok: true, id: (result as { insertId: number }).insertId }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Could not save the case to MySQL. Confirm that the schema is installed.' }, { status: 503 });
  }
}
