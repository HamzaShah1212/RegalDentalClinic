import { NextResponse } from 'next/server';
import { isAdminRequest, isSameOriginRequest } from '@/lib/admin-auth';
import { getPool } from '@/lib/db';
import { cleanServiceInput, type ServiceInput } from '@/lib/service-validation';

export const runtime = 'nodejs';

function validId(value: string) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to update services.' }, { status: 401 });
  const id = validId((await context.params).id);
  if (!id) return NextResponse.json({ error: 'Invalid service ID.' }, { status: 400 });
  let body: ServiceInput;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }); }
  if (typeof body.published === 'boolean' && Object.keys(body).length === 1) {
    try {
      const [result] = await getPool().execute('UPDATE services SET published = ? WHERE id = ?', [body.published ? 1 : 0, id]);
      return (result as { affectedRows: number }).affectedRows ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'Service not found.' }, { status: 404 });
    } catch { return NextResponse.json({ error: 'Could not update this service.' }, { status: 503 }); }
  }
  const cleaned = cleanServiceInput(body);
  if ('error' in cleaned) return NextResponse.json({ error: cleaned.error }, { status: 400 });
  const item = cleaned.value;
  try {
    const [result] = await getPool().execute('UPDATE services SET slug = ?, code = ?, title = ?, description = ?, details = ?, treatment_price = ?, treatment_duration = ?, required_visits = ?, aftercare = ?, warranty_policy = ?, tags = ?, tone = ?, symbol = ?, image_url = ?, image_alt = ?, sort_order = ?, published = ? WHERE id = ?', [item.slug, item.code, item.title, item.description, item.details, item.treatmentPrice, item.treatmentDuration, item.requiredVisits, item.aftercare, item.warrantyPolicy, JSON.stringify(item.tags), item.tone, item.symbol, item.imageUrl, item.imageAlt, item.sortOrder, item.published, id]);
    if ((result as { affectedRows: number }).affectedRows) return NextResponse.json({ ok: true });
    const [rows] = await getPool().execute<Array<import('mysql2/promise').RowDataPacket & { id: number }>>('SELECT id FROM services WHERE id = ? LIMIT 1', [id]);
    return rows.length ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'Service not found.' }, { status: 404 });
  } catch (error) {
    const duplicate = typeof error === 'object' && error !== null && 'code' in error && error.code === 'ER_DUP_ENTRY';
    return NextResponse.json({ error: duplicate ? 'That service URL is already in use. Choose another URL.' : 'Could not update this service.' }, { status: duplicate ? 409 : 503 });
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to delete services.' }, { status: 401 });
  const id = validId((await context.params).id);
  if (!id) return NextResponse.json({ error: 'Invalid service ID.' }, { status: 400 });
  try {
    const [result] = await getPool().execute('DELETE FROM services WHERE id = ?', [id]);
    return (result as { affectedRows: number }).affectedRows ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'Service not found.' }, { status: 404 });
  } catch { return NextResponse.json({ error: 'Could not delete this service.' }, { status: 503 }); }
}
