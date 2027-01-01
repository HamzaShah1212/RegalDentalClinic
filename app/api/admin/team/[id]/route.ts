import { NextResponse } from 'next/server';
import { isAdminRequest, isSameOriginRequest } from '@/lib/admin-auth';
import { getPool } from '@/lib/db';

export const runtime = 'nodejs';

function validId(value: string) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function validInput(body: Record<string, unknown>) {
  const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
  const designation = typeof body.designation === 'string' ? body.designation.trim() : '';
  const qualifications = typeof body.qualifications === 'string' ? body.qualifications.trim() : '';
  const biography = typeof body.biography === 'string' ? body.biography.trim() : '';
  const photoUrl = typeof body.photoUrl === 'string' ? body.photoUrl.trim() : '';
  const photoAlt = typeof body.photoAlt === 'string' ? body.photoAlt.trim() : '';
  const sortOrder = Number(body.sortOrder);
  if (!fullName || fullName.length > 160 || designation.length > 160 || qualifications.length > 255 ||
      biography.length > 4000 || photoUrl.length > 1000 || photoAlt.length > 200 ||
      !Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 9999 || typeof body.published !== 'boolean') {
    return null;
  }
  if (photoUrl && !/^\/uploads\/team\/[a-f0-9-]+\.(?:png|jpe?g|webp)$/i.test(photoUrl)) {
    try {
      if (new URL(photoUrl).protocol !== 'https:') return null;
    } catch {
      return null;
    }
  }
  return { fullName, designation, qualifications, biography, photoUrl, photoAlt, sortOrder, published: body.published };
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to update team members.' }, { status: 401 });
  const id = validId((await context.params).id);
  if (!id) return NextResponse.json({ error: 'Invalid team member ID.' }, { status: 400 });
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }
  const member = validInput(body);
  if (!member) return NextResponse.json({ error: 'Check the team member details and try again.' }, { status: 400 });
  try {
    const [result] = await getPool().execute(
      'UPDATE team_members SET full_name = ?, designation = ?, qualifications = ?, biography = ?, photo_url = ?, photo_alt = ?, sort_order = ?, published = ? WHERE id = ?',
      [member.fullName, member.designation, member.qualifications, member.biography, member.photoUrl, member.photoAlt, member.sortOrder, member.published ? 1 : 0, id],
    );
    if ((result as { affectedRows: number }).affectedRows) return NextResponse.json({ ok: true });
    const [rows] = await getPool().execute('SELECT id FROM team_members WHERE id = ? LIMIT 1', [id]);
    return (rows as { id: number }[]).length
      ? NextResponse.json({ ok: true })
      : NextResponse.json({ error: 'Team member not found.' }, { status: 404 });
  } catch {
    return NextResponse.json({ error: 'Could not update this team member.' }, { status: 503 });
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to delete team members.' }, { status: 401 });
  const id = validId((await context.params).id);
  if (!id) return NextResponse.json({ error: 'Invalid team member ID.' }, { status: 400 });
  try {
    const [result] = await getPool().execute('DELETE FROM team_members WHERE id = ?', [id]);
    return (result as { affectedRows: number }).affectedRows
      ? NextResponse.json({ ok: true })
      : NextResponse.json({ error: 'Team member not found.' }, { status: 404 });
  } catch {
    return NextResponse.json({ error: 'Could not delete this team member.' }, { status: 503 });
  }
}
