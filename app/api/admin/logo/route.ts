import { NextResponse } from 'next/server';
import { isAdminRequest, isSameOriginRequest } from '@/lib/admin-auth';
import { getSiteBranding, resetSiteLogo, saveSiteBranding } from '@/lib/site-branding';

export const runtime = 'nodejs';
const MAX_LOGO_BYTES = 4 * 1024 * 1024;

function detectLogoMime(buffer: Buffer) {
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'image/png';
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

export async function GET() {
  if (!await isAdminRequest()) {
    return NextResponse.json({ error: 'Sign in to manage site branding.' }, { status: 401 });
  }
  const branding = await getSiteBranding();
  return NextResponse.json({ branding }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  }
  if (!await isAdminRequest()) {
    return NextResponse.json({ error: 'Sign in to update the site logo.' }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: 'The upload could not be read.' }, { status: 400 });
  }

  const brandName = String(form.get('brandName') ?? 'REGAL').trim().slice(0, 80) || 'REGAL';
  const brandTagline = String(form.get('brandTagline') ?? 'DENTAL CLINIC').trim().slice(0, 80);
  const showText = form.get('showText') !== 'false';
  const file = form.get('logo');

  let logoData: Buffer | null = null;
  let logoMime: string | null = null;

  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_LOGO_BYTES) {
      return NextResponse.json({ error: 'Logo image must be 4 MB or smaller.' }, { status: 413 });
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const detected = detectLogoMime(buffer);
    if (!detected) {
      return NextResponse.json({ error: 'Use a PNG, JPEG, or WebP logo image.' }, { status: 415 });
    }
    logoData = buffer;
    logoMime = detected;
  }

  try {
    await saveSiteBranding({ logoData, logoMime, brandName, brandTagline, showText });
    const branding = await getSiteBranding();
    return NextResponse.json({ ok: true, branding }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Could not save the logo. Check the database connection.' }, { status: 503 });
  }
}

export async function DELETE(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  }
  if (!await isAdminRequest()) {
    return NextResponse.json({ error: 'Sign in to reset the site logo.' }, { status: 401 });
  }
  try {
    await resetSiteLogo();
    const branding = await getSiteBranding();
    return NextResponse.json({ ok: true, branding }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Could not reset the logo.' }, { status: 503 });
  }
}
