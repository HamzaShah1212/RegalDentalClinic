import { NextResponse } from 'next/server';
import { isAdminRequest, isSameOriginRequest } from '@/lib/admin-auth';
import { getClinicProfile, saveClinicProfile, EMPTY_CLINIC_PROFILE, type ClinicProfile } from '@/lib/clinic-profile';
export const runtime = 'nodejs';
export async function GET() {
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to edit clinic information.' }, { status: 401 });
  try { return NextResponse.json({ profile: await getClinicProfile() }, { headers: { 'Cache-Control': 'no-store' } }); }
  catch { return NextResponse.json({ error: 'Clinic profile table is not installed. Apply migration 009_clinic_complete_profile.sql.' }, { status: 503 }); }
}
export async function PATCH(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to edit clinic information.' }, { status: 401 });
  let body: { profile?: Record<string, unknown> }; try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }); }
  const input = body.profile; if (!input) return NextResponse.json({ error: 'Clinic fields are missing.' }, { status: 400 });
  const textFields = ['clinic_history','mission','vision','usp','official_email','sterilization','emergency_services','consultation_fee','installment_options','parking','google_reviews_url','privacy_policy','cancellation_policy','tiktok_url','interior_photo_url','exterior_photo_url','team_photo_url','equipment_photo_url','sterilization_photo_url'] as const;
  const profile = { ...EMPTY_CLINIC_PROFILE } as ClinicProfile;
  for (const key of textFields) { const value = input[key]; if (typeof value !== 'string' || value.length > 5000) return NextResponse.json({ error: `Invalid ${key.replaceAll('_',' ')}.` }, { status: 400 }); (profile as unknown as Record<string, unknown>)[key] = value.trim(); }
  const year = Number(input.establishment_year || 0); if (!Number.isInteger(year) || year < 0 || year > 2100) return NextResponse.json({ error: 'Enter a valid establishment year.' }, { status: 400 }); profile.establishment_year = year;
  if (typeof input.published !== 'boolean') return NextResponse.json({ error: 'Choose whether clinic information is published.' }, { status: 400 }); profile.published = input.published;
  const listKeys = ['team_members','equipment','payment_methods','testimonials','gallery_images','clinic_blogs'] as const;
  for (const key of listKeys) { const value = input[key]; if (!Array.isArray(value) || value.some(item => typeof item !== 'string')) return NextResponse.json({ error: `Invalid ${key.replaceAll('_',' ')}.` }, { status: 400 }); (profile as unknown as Record<string, unknown>)[key] = value.map(item => item.trim()).filter(Boolean).slice(0, 50); }
  try { await saveClinicProfile(profile); return NextResponse.json({ ok: true, profile }); }
  catch { return NextResponse.json({ error: 'Could not save clinic information. Apply migration 009_clinic_complete_profile.sql.' }, { status: 503 }); }
}
