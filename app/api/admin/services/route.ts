import { NextResponse } from 'next/server';
import { isAdminRequest, isSameOriginRequest } from '@/lib/admin-auth';
import { getAdminServices } from '@/lib/services';
import { getPool } from '@/lib/db';
import { cleanServiceInput, type ServiceInput } from '@/lib/service-validation';

export const runtime = 'nodejs';

export async function GET() {
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to manage services.' }, { status: 401 });
  try { return NextResponse.json({ services: await getAdminServices() }, { headers: { 'Cache-Control': 'no-store' } }); }
  catch { return NextResponse.json({ error: 'Could not load services. Apply migration 005_services.sql.' }, { status: 503 }); }
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to add a service.' }, { status: 401 });
  let body: ServiceInput;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }); }
  const cleaned = cleanServiceInput(body);
  if ('error' in cleaned) return NextResponse.json({ error: cleaned.error }, { status: 400 });
  const item = cleaned.value;
  try {
    const [result] = await getPool().execute('INSERT INTO services (slug, code, title, description, details, treatment_price, treatment_duration, required_visits, aftercare, warranty_policy, tags, tone, symbol, image_url, image_alt, sort_order, published) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [item.slug, item.code, item.title, item.description, item.details, item.treatmentPrice, item.treatmentDuration, item.requiredVisits, item.aftercare, item.warrantyPolicy, JSON.stringify(item.tags), item.tone, item.symbol, item.imageUrl, item.imageAlt, item.sortOrder, item.published]);
    return NextResponse.json({ ok: true, id: (result as { insertId: number }).insertId }, { status: 201 });
  } catch (error) {
    const duplicate = typeof error === 'object' && error !== null && 'code' in error && error.code === 'ER_DUP_ENTRY';
    return NextResponse.json({ error: duplicate ? 'That service URL is already in use. Choose another URL.' : 'Could not save the service.' }, { status: duplicate ? 409 : 503 });
  }
}
