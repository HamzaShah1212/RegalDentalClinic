import { NextResponse } from 'next/server';
import { isAdminRequest, isSameOriginRequest } from '@/lib/admin-auth';
import { getPool } from '@/lib/db';

export const runtime = 'nodejs';

function parseId(value: string) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to update client videos.' }, { status: 401 });
  const id = parseId((await params).id);
  if (!id) return NextResponse.json({ error: 'Invalid video ID.' }, { status: 400 });
  let body: { published?: boolean };
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }); }
  if (typeof body.published !== 'boolean') return NextResponse.json({ error: 'Choose whether to publish this video.' }, { status: 400 });
  try {
    const [result] = await getPool().execute('UPDATE client_treatment_videos SET published = ? WHERE id = ? AND consent_confirmed = 1', [body.published ? 1 : 0, id]);
    if (!(result as { affectedRows: number }).affectedRows) return NextResponse.json({ error: 'Video not found or permission is missing.' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: 'Could not update this video.' }, { status: 503 }); }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to delete client videos.' }, { status: 401 });
  const id = parseId((await params).id);
  if (!id) return NextResponse.json({ error: 'Invalid video ID.' }, { status: 400 });
  try {
    const [result] = await getPool().execute('DELETE FROM client_treatment_videos WHERE id = ?', [id]);
    if (!(result as { affectedRows: number }).affectedRows) return NextResponse.json({ error: 'Video not found.' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: 'Could not delete this video.' }, { status: 503 }); }
}
