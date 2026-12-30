import { NextResponse } from 'next/server';
import { isAdminRequest, isSameOriginRequest } from '@/lib/admin-auth';
import { getAdminSmilePreviews, getPool } from '@/lib/db';

export const runtime = 'nodejs';
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

function detectImageMime(buffer: Buffer) {
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'image/png';
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

export async function GET() {
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to manage homepage previews.' }, { status: 401 });
  try {
    return NextResponse.json({ previews: await getAdminSmilePreviews() }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Could not read homepage previews from MySQL. Import the updated db/schema.sql.' }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to add homepage previews.' }, { status: 401 });
  if (Number(request.headers.get('content-length') || 0) > 17 * 1024 * 1024) return NextResponse.json({ error: 'The upload is too large.' }, { status: 413 });

  let form: FormData;
  try { form = await request.formData(); } catch { return NextResponse.json({ error: 'The form could not be read.' }, { status: 400 }); }
  const label = String(form.get('label') || '').trim();
  const title = String(form.get('title') || '').trim();
  const description = String(form.get('description') || '').trim();
  const stepOne = String(form.get('stepOne') || '').trim();
  const stepTwo = String(form.get('stepTwo') || '').trim();
  const stepThree = String(form.get('stepThree') || '').trim();
  const usePermissionConfirmed = form.get('usePermissionConfirmed') === 'true';
  if (!label || label.length > 80 || !title || title.length > 160 || !description || description.length > 2000 || [stepOne, stepTwo, stepThree].some(step => !step || step.length > 180)) {
    return NextResponse.json({ error: 'Complete each field and stay within its character limit.' }, { status: 400 });
  }
  if (!usePermissionConfirmed) return NextResponse.json({ error: 'Confirm that you have permission to use both photos on the public homepage.' }, { status: 400 });
  const beforeFile = form.get('beforeImage');
  const afterFile = form.get('afterImage');
  if (!(beforeFile instanceof File) || !(afterFile instanceof File) || !beforeFile.size || !afterFile.size) return NextResponse.json({ error: 'Choose both preview images.' }, { status: 400 });
  if (beforeFile.size > MAX_IMAGE_BYTES || afterFile.size > MAX_IMAGE_BYTES) return NextResponse.json({ error: 'Each image must be 8 MB or smaller.' }, { status: 413 });
  const beforeImage = Buffer.from(await beforeFile.arrayBuffer());
  const afterImage = Buffer.from(await afterFile.arrayBuffer());
  const beforeMime = detectImageMime(beforeImage);
  const afterMime = detectImageMime(afterImage);
  if (!beforeMime || !afterMime) return NextResponse.json({ error: 'Use JPEG, PNG, or WebP image files.' }, { status: 415 });

  try {
    const isActive = form.get('isActive') === 'true' ? 1 : 0;
    const [orderRows] = await getPool().query<Array<{ next_order: number } & import('mysql2/promise').RowDataPacket>>('SELECT COALESCE(MAX(sort_order), 0) + 1 AS next_order FROM smile_previews');
    const [result] = await getPool().execute(
      'INSERT INTO smile_previews (label, title, description, before_image, before_mime, after_image, after_mime, step_one, step_two, step_three, is_active, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [label, title, description, beforeImage, beforeMime, afterImage, afterMime, stepOne, stepTwo, stepThree, isActive, orderRows[0].next_order],
    );
    return NextResponse.json({ ok: true, id: (result as { insertId: number }).insertId }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Could not save this homepage preview. Import the updated db/schema.sql.' }, { status: 503 });
  }
}
