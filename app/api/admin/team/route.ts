import { NextResponse } from 'next/server';
import { isAdminRequest, isSameOriginRequest } from '@/lib/admin-auth';
import { getAdminTeamMembers } from '@/lib/team';
import { getPool } from '@/lib/db';

export const runtime = 'nodejs';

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

export async function GET() {
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to manage team members.' }, { status: 401 });
  try {
    return NextResponse.json({ members: await getAdminTeamMembers() }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Apply migration 012_team_members.sql.' }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to add team members.' }, { status: 401 });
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
      'INSERT INTO team_members (full_name, designation, qualifications, biography, photo_url, photo_alt, sort_order, published) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [member.fullName, member.designation, member.qualifications, member.biography, member.photoUrl, member.photoAlt, member.sortOrder, member.published ? 1 : 0],
    );
    return NextResponse.json({ ok: true, id: (result as { insertId: number }).insertId }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Could not save this team member.' }, { status: 503 });
  }
}
