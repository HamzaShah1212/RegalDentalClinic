import { NextResponse } from 'next/server';
import { isAdminRequest, isSameOriginRequest } from '@/lib/admin-auth';
import { getPool } from '@/lib/db';

export const runtime = 'nodejs';
type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to update homepage previews.' }, { status: 401 });
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) return NextResponse.json({ error: 'Invalid preview id.' }, { status: 400 });
  let body: { isActive?: boolean };
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid update.' }, { status: 400 }); }
  if (typeof body.isActive !== 'boolean') return NextResponse.json({ error: 'Choose whether to show this preview.' }, { status: 400 });
  try {
    const [result] = await getPool().execute('UPDATE smile_previews SET is_active = ? WHERE id = ?', [body.isActive ? 1 : 0, id]);
    if ((result as { affectedRows: number }).affectedRows === 0) return NextResponse.json({ error: 'Preview not found.' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Could not update this homepage preview.' }, { status: 503 });
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to delete homepage previews.' }, { status: 401 });
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) return NextResponse.json({ error: 'Invalid preview id.' }, { status: 400 });
  try {
    const [result] = await getPool().execute('DELETE FROM smile_previews WHERE id = ?', [id]);
    if ((result as { affectedRows: number }).affectedRows === 0) return NextResponse.json({ error: 'Preview not found.' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Could not delete this homepage preview.' }, { status: 503 });
  }
}
