import { NextResponse } from 'next/server';
import { isAdminRequest, isSameOriginRequest } from '@/lib/admin-auth';
import { getHeroContent, saveHeroContent } from '@/lib/home-content';
import { DEFAULT_HERO_CONTENT, type HeroContent } from '@/lib/home-content-types';

export const runtime = 'nodejs';

function validLink(value: string, image = false) {
  if (!image && (value.startsWith('#') || (value.startsWith('/') && !value.startsWith('//')))) return true;
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
}

export async function GET() {
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to edit homepage content.' }, { status: 401 });
  try {
    return NextResponse.json({ hero: await getHeroContent() }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Homepage content table is not installed. Apply migration 003_home_hero_content.sql.' }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to edit homepage content.' }, { status: 401 });
  let body: { hero?: Record<string, unknown> };
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }); }
  const input = body.hero;
  if (!input || typeof input !== 'object') return NextResponse.json({ error: 'Homepage fields are missing.' }, { status: 400 });
  const result = {} as HeroContent;
  const fields = Object.keys(DEFAULT_HERO_CONTENT) as (keyof HeroContent)[];
  for (const field of fields) {
    const value = input[field];
    const maxLength = field === 'intro' ? 600 : field.endsWith('_url') ? 1000 : 160;
    if (typeof value !== 'string' || !value.trim() || value.trim().length > maxLength) {
      return NextResponse.json({ error: `Complete “${field.replaceAll('_', ' ')}” within ${maxLength} characters.` }, { status: 400 });
    }
    result[field] = value.trim();
  }
  for (const field of ['primary_url', 'secondary_url', 'floating_link_url'] as const) {
    if (!validLink(result[field])) return NextResponse.json({ error: 'Links must be secure https URLs or local page links such as /appointment and #care.' }, { status: 400 });
  }
  for (const field of ['hero_image_url', 'immersive_image_url'] as const) {
    if (!validLink(result[field], true)) return NextResponse.json({ error: 'Hero images must use a secure https URL.' }, { status: 400 });
  }
  try {
    await saveHeroContent(result);
    return NextResponse.json({ ok: true, hero: result });
  } catch {
    return NextResponse.json({ error: 'Could not save homepage content. Apply migration 003_home_hero_content.sql.' }, { status: 503 });
  }
}
