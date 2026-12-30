import { NextResponse } from 'next/server';
import { isAdminRequest, isSameOriginRequest } from '@/lib/admin-auth';
import { getPool } from '@/lib/db';

export const runtime = 'nodejs';
type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to update a case.' }, { status: 401 });
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) return NextResponse.json({ error: 'Invalid case id.' }, { status: 400 });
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
