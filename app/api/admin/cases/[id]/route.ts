import { NextResponse } from 'next/server';
import { isAdminRequest, isSameOriginRequest } from '@/lib/admin-auth';
import { getPool } from '@/lib/db';

export const runtime = 'nodejs';
type RouteContext = { params: Promise<{ id: string }> };

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

function detectImageMime(buffer: Buffer) {
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'image/png';
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to update a case.' }, { status: 401 });
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) return NextResponse.json({ error: 'Invalid case id.' }, { status: 400 });

  const contentType = request.headers.get('content-type') || '';
  if (contentType.includes('multipart/form-data')) {
    let form: FormData;
    try { form = await request.formData(); } catch { return NextResponse.json({ error: 'The form could not be read.' }, { status: 400 }); }
    const title = String(form.get('title') || '').trim();
    const treatment = String(form.get('treatment') || '').trim();
    const summary = String(form.get('summary') || '').trim();
    const consentConfirmed = form.get('consentConfirmed') === 'true';
    const published = form.get('published') === 'true' ? 1 : 0;
    if (!title || title.length > 160 || !treatment || treatment.length > 120 || !summary || summary.length > 2000) {
      return NextResponse.json({ error: 'Add a title, treatment, and summary within the field limits.' }, { status: 400 });
    }
    if (published === 1 && !consentConfirmed) {
      return NextResponse.json({ error: 'Patient permission must be confirmed before publishing.' }, { status: 409 });
    }

    const beforeFile = form.get('beforeImage');
    const afterFile = form.get('afterImage');

    try {
      if (beforeFile instanceof File && beforeFile.size > 0 && afterFile instanceof File && afterFile.size > 0) {
        if (beforeFile.size > MAX_IMAGE_BYTES || afterFile.size > MAX_IMAGE_BYTES) {
          return NextResponse.json({ error: 'Each image must be 8 MB or smaller.' }, { status: 413 });
        }
        const beforeImage = Buffer.from(await beforeFile.arrayBuffer());
        const afterImage = Buffer.from(await afterFile.arrayBuffer());
        const beforeMime = detectImageMime(beforeImage);
        const afterMime = detectImageMime(afterImage);
        if (!beforeMime || !afterMime) return NextResponse.json({ error: 'Use JPEG, PNG, or WebP image files.' }, { status: 415 });

        const [result] = await getPool().execute(
          'UPDATE before_after_cases SET title = ?, treatment = ?, summary = ?, before_image = ?, before_mime = ?, after_image = ?, after_mime = ?, consent_confirmed = ?, published = ? WHERE id = ?',
          [title, treatment, summary, beforeImage, beforeMime, afterImage, afterMime, consentConfirmed ? 1 : 0, published, id]
        );
        if ((result as { affectedRows: number }).affectedRows === 0) return NextResponse.json({ error: 'Case not found.' }, { status: 404 });
      } else {
        const [result] = await getPool().execute(
          'UPDATE before_after_cases SET title = ?, treatment = ?, summary = ?, consent_confirmed = ?, published = ? WHERE id = ?',
          [title, treatment, summary, consentConfirmed ? 1 : 0, published, id]
        );
        if ((result as { affectedRows: number }).affectedRows === 0) return NextResponse.json({ error: 'Case not found.' }, { status: 404 });
      }
      return NextResponse.json({ ok: true });
    } catch {
      return NextResponse.json({ error: 'Could not update the case in MySQL.' }, { status: 503 });
    }
  } else {
    let body: { published?: boolean };
    try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid update.' }, { status: 400 }); }
    if (typeof body.published !== 'boolean') return NextResponse.json({ error: 'Choose whether to publish the case.' }, { status: 400 });
    try {
      const [cases] = await getPool().execute<Array<{ consent_confirmed: number } & import('mysql2/promise').RowDataPacket>>('SELECT consent_confirmed FROM before_after_cases WHERE id = ? LIMIT 1', [id]);
      if (!cases[0]) return NextResponse.json({ error: 'Case not found.' }, { status: 404 });
      if (body.published && cases[0].consent_confirmed !== 1) return NextResponse.json({ error: 'Patient permission must be confirmed before publishing.' }, { status: 409 });
      const [result] = await getPool().execute('UPDATE before_after_cases SET published = ? WHERE id = ?', [body.published ? 1 : 0, id]);
      if ((result as { affectedRows: number }).affectedRows === 0) return NextResponse.json({ error: 'Case not found.' }, { status: 404 });
      return NextResponse.json({ ok: true });
    } catch {
      return NextResponse.json({ error: 'Could not update the case in MySQL.' }, { status: 503 });
    }
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to delete a case.' }, { status: 401 });
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) return NextResponse.json({ error: 'Invalid case id.' }, { status: 400 });
  try {
    const [result] = await getPool().execute('DELETE FROM before_after_cases WHERE id = ?', [id]);
    if ((result as { affectedRows: number }).affectedRows === 0) return NextResponse.json({ error: 'Case not found.' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Could not delete the case from MySQL.' }, { status: 503 });
  }
}
