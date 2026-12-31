import { NextResponse } from 'next/server';
import { isAdminRequest, isSameOriginRequest } from '@/lib/admin-auth';
import { getDentistProfile, isSupportedDentistVideoUrl, saveDentistProfile, deleteDentistProfile, type DentistProfile } from '@/lib/dentist-profile';

export const runtime = 'nodejs';

function validPhotoUrl(value: string) {
  if (/^\/uploads\/dentist\/[a-f0-9-]+\.(?:png|jpe?g|webp)$/i.test(value)) return true;
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
}

export async function GET() {
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to edit the dentist profile.' }, { status: 401 });
  try {
    return NextResponse.json({ profile: await getDentistProfile() }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Dentist profile table is not installed. Apply migration 007_dentist_profile.sql.' }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to edit the dentist profile.' }, { status: 401 });
  let body: { profile?: Record<string, unknown> };
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }); }
  const input = body.profile;
  if (!input || typeof input !== 'object') return NextResponse.json({ error: 'Dentist profile fields are missing.' }, { status: 400 });

  const stringFields = ['full_name', 'qualifications', 'pmdc_registration', 'introduction', 'photo_url', 'photo_alt', 'intro_video_url'] as const;
  const limits = { full_name: 160, qualifications: 255, pmdc_registration: 80, introduction: 1800, photo_url: 1000, photo_alt: 200, intro_video_url: 1000 };
  const values = {} as Record<(typeof stringFields)[number], string>;
  for (const field of stringFields) {
    const value = input[field];
    if (typeof value !== 'string' || value.trim().length > limits[field]) {
      return NextResponse.json({ error: `Keep “${field.replaceAll('_', ' ')}” under ${limits[field]} characters.` }, { status: 400 });
    }
    values[field] = value.trim();
  }
  const years = Number(input.years_experience);
  if (!Number.isInteger(years) || years < 0 || years > 70) return NextResponse.json({ error: 'Years of experience must be a whole number from 0 to 70.' }, { status: 400 });
  if (typeof input.published !== 'boolean') return NextResponse.json({ error: 'Choose whether the profile should be published.' }, { status: 400 });
  if (values.photo_url && !validPhotoUrl(values.photo_url)) return NextResponse.json({ error: 'Use an HTTPS portrait image URL or upload a JPEG, PNG, or WebP portrait.' }, { status: 400 });
  if (!isSupportedDentistVideoUrl(values.intro_video_url)) return NextResponse.json({ error: 'Use an MP4/WebM video URL or a YouTube/Vimeo video link.' }, { status: 400 });

  const specializations = Array.isArray(input.specializations)
    ? input.specializations.filter((item): item is string => typeof item === 'string').map(item => item.trim()).filter(Boolean)
    : [];
  if (specializations.length > 12 || specializations.some(item => item.length > 80)) return NextResponse.json({ error: 'Add up to 12 specializations, each under 80 characters.' }, { status: 400 });

  const profile: DentistProfile = {
    published: input.published,
    full_name: values.full_name,
    qualifications: values.qualifications,
    pmdc_registration: values.pmdc_registration,
    years_experience: years,
    specializations,
    introduction: values.introduction,
    photo_url: values.photo_url,
    photo_alt: values.photo_alt,
    intro_video_url: values.intro_video_url,
  };
  if (profile.published && (!profile.full_name || !profile.qualifications || !profile.pmdc_registration || years < 1 || !specializations.length || !profile.introduction || !profile.photo_url || !profile.photo_alt)) {
    return NextResponse.json({ error: 'To publish, complete the name, qualifications, PMDC number, experience, at least one specialization, introduction, and portrait with alt text.' }, { status: 400 });
  }

  try {
    await saveDentistProfile(profile);
    return NextResponse.json({ ok: true, profile });
  } catch {
    return NextResponse.json({ error: 'Could not save the profile. Apply migration 007_dentist_profile.sql.' }, { status: 503 });
  }
}
export async function DELETE(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to delete the dentist profile.' }, { status: 401 });
  try {
    await deleteDentistProfile();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Could not delete the dentist profile.' }, { status: 503 });
  }
}

