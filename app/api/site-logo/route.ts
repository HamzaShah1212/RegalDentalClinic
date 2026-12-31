import { NextResponse } from 'next/server';
import { getSiteBranding, getSiteLogoBinary } from '@/lib/site-branding';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const url = new URL(request.url);
  if (url.searchParams.get('meta') === '1') {
    const branding = await getSiteBranding();
    return NextResponse.json(branding, {
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  const logo = await getSiteLogoBinary();
  if (!logo) {
    return NextResponse.json({ error: 'No custom logo uploaded.' }, { status: 404 });
  }

  const hasVersion = url.searchParams.has('v');
  return new NextResponse(new Uint8Array(logo.data), {
    status: 200,
    headers: {
      'Content-Type': logo.mime,
      'Content-Length': String(logo.data.byteLength),
      'Cache-Control': hasVersion ? 'public, max-age=31536000, immutable' : 'no-store',
    },
  });
}
