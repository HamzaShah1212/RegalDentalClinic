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

  const stringFields = ['full_name', 'designation', 'qualifications', 'pmdc_registration', 'graduation_university', 'additional_qualifications', 'introduction', 'personal_story', 'photo_url', 'photo_alt', 'intro_video_url', 'clinic_tour_video_url'] as const;
  const limits = { full_name: 160, designation: 160, qualifications: 255, pmdc_registration: 80, graduation_university: 180, additional_qualifications: 1000, introduction: 1800, personal_story: 3000, photo_url: 1000, photo_alt: 200, intro_video_url: 1000, clinic_tour_video_url: 1000 };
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
  const graduationYear = Number(input.graduation_year || 0);
  if (!Number.isInteger(graduationYear) || graduationYear < 0 || graduationYear > 2100) return NextResponse.json({ error: 'Enter a valid graduation year.' }, { status: 400 });
  if (typeof input.published !== 'boolean') return NextResponse.json({ error: 'Choose whether the profile should be published.' }, { status: 400 });
  if (values.photo_url && !validPhotoUrl(values.photo_url)) return NextResponse.json({ error: 'Use an HTTPS portrait image URL or upload a JPEG, PNG, or WebP portrait.' }, { status: 400 });
  if (!isSupportedDentistVideoUrl(values.intro_video_url)) return NextResponse.json({ error: 'Use an MP4/WebM video URL or a YouTube/Vimeo video link.' }, { status: 400 });
  if (!isSupportedDentistVideoUrl(values.clinic_tour_video_url)) return NextResponse.json({ error: 'Use an MP4/WebM URL or YouTube/Vimeo link for the clinic tour.' }, { status: 400 });

  const listField = (key: string, limit: number) => {
    const value = Array.isArray(input[key]) ? input[key].filter((item): item is string => typeof item === 'string').map(item => item.trim()).filter(Boolean) : [];
    if (value.length > limit || value.some(item => item.length > 300)) return null;
    return value;
  };
  const specializations = listField('specializations', 12);
  const awards = listField('awards', 30);
  const memberships = listField('professional_memberships', 30);
  const certificates = listField('certificate_urls', 30);
  if (!specializations || !awards || !memberships || !certificates) return NextResponse.json({ error: 'Keep list fields concise: up to 30 items and 300 characters per item.' }, { status: 400 });

  const profile: DentistProfile = {
    published: input.published,
    full_name: values.full_name,
    designation: values.designation,
    qualifications: values.qualifications,
    pmdc_registration: values.pmdc_registration,
    graduation_university: values.graduation_university,
    graduation_year: graduationYear,
    additional_qualifications: values.additional_qualifications,
    years_experience: years,
    specializations,
    introduction: values.introduction,
    personal_story: values.personal_story,
    awards,
    professional_memberships: memberships,
    photo_url: values.photo_url,
    photo_alt: values.photo_alt,
    intro_video_url: values.intro_video_url,
    clinic_tour_video_url: values.clinic_tour_video_url,
    certificate_urls: certificates,
  };
  if (profile.published && !profile.full_name) {
    return NextResponse.json({ error: 'To publish, please provide at least the doctor name.' }, { status: 400 });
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

