import { NextResponse } from 'next/server';
import { isAdminRequest, isSameOriginRequest } from '@/lib/admin-auth';
import { getAdminDashboardData, updateAdminRecordStatus } from '@/lib/db';

export const runtime = 'nodejs';

export async function GET() {
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to view dashboard data.' }, { status: 401 });
  try {
    return NextResponse.json(await getAdminDashboardData(), { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Could not load dashboard data. Confirm db/schema.sql is installed.' }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to update records.' }, { status: 401 });
  let body: { kind?: string; id?: number; status?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }); }
  if ((body.kind !== 'appointment' && body.kind !== 'message') || !Number.isSafeInteger(body.id) || (body.id as number) < 1 || typeof body.status !== 'string') {
    return NextResponse.json({ error: 'Choose a valid record and status.' }, { status: 400 });
  }
  try {
    const affectedRows = await updateAdminRecordStatus(body.kind, body.id as number, body.status);
    if (!affectedRows) return NextResponse.json({ error: 'Record not found.' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'That status is not available for this record.' }, { status: 400 });
  }
}
