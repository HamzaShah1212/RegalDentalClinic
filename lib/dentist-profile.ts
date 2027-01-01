import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '@/lib/db';

export type DentistProfile = {
  published: boolean;
  full_name: string;
  designation: string;
  qualifications: string;
  pmdc_registration: string;
  graduation_university: string;
  graduation_year: number;
  additional_qualifications: string;
  years_experience: number;
  specializations: string[];
  introduction: string;
  personal_story: string;
  awards: string[];
  professional_memberships: string[];
  photo_url: string;
  photo_alt: string;
  intro_video_url: string;
  clinic_tour_video_url: string;
  certificate_urls: string[];
};

type DentistProfileRow = RowDataPacket & Omit<DentistProfile, 'published' | 'specializations' | 'awards' | 'professional_memberships' | 'certificate_urls' | 'intro_video_url' | 'clinic_tour_video_url'> & {
  published: number;
  specializations: string;
  awards: string;
  professional_memberships: string;
  certificate_urls: string;
  intro_video_url: string | null;
  clinic_tour_video_url: string;
};

export const EMPTY_DENTIST_PROFILE: DentistProfile = {
  published: false,
  full_name: '', designation: '', qualifications: '', pmdc_registration: '',
  graduation_university: '', graduation_year: 0, additional_qualifications: '',
  years_experience: 0, specializations: [], introduction: '', personal_story: '',
  awards: [], professional_memberships: [], photo_url: '', photo_alt: '',
  intro_video_url: '', clinic_tour_video_url: '', certificate_urls: [],
};

function parseJsonList(value: string) {
  try {
    const parsed: unknown = JSON.parse(value || '[]');
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch { return []; }
}

export async function getDentistProfile(): Promise<DentistProfile> {
  const [rows] = await getPool().execute<DentistProfileRow[]>(
    `SELECT published, full_name, designation, qualifications, pmdc_registration,
      graduation_university, graduation_year, additional_qualifications, years_experience,
      specializations, introduction, personal_story, awards, professional_memberships,
      photo_url, photo_alt, intro_video_url, clinic_tour_video_url, certificate_urls
     FROM dentist_profile_settings WHERE id = 1 LIMIT 1`,
  );
  const row = rows[0];
  if (!row) return EMPTY_DENTIST_PROFILE;
  return {
    published: Number(row.published) === 1,
    full_name: row.full_name,
    designation: row.designation || '',
    qualifications: row.qualifications,
    pmdc_registration: row.pmdc_registration,
    graduation_university: row.graduation_university || '',
    graduation_year: Number(row.graduation_year || 0),
    additional_qualifications: row.additional_qualifications || '',
    years_experience: Number(row.years_experience),
    specializations: parseJsonList(row.specializations),
    introduction: row.introduction,
    personal_story: row.personal_story || '',
    awards: parseJsonList(row.awards),
    professional_memberships: parseJsonList(row.professional_memberships),
    photo_url: row.photo_url,
    photo_alt: row.photo_alt,
    intro_video_url: row.intro_video_url || '',
    clinic_tour_video_url: row.clinic_tour_video_url || '',
    certificate_urls: parseJsonList(row.certificate_urls),
  };
}

export async function saveDentistProfile(profile: DentistProfile) {
  await getPool().execute(
    `INSERT INTO dentist_profile_settings
      (id, published, full_name, designation, qualifications, pmdc_registration, graduation_university,
       graduation_year, additional_qualifications, years_experience, specializations, introduction,
       personal_story, awards, professional_memberships, photo_url, photo_alt, intro_video_url,
       clinic_tour_video_url, certificate_urls)
     VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE published=VALUES(published), full_name=VALUES(full_name), designation=VALUES(designation),
       qualifications=VALUES(qualifications), pmdc_registration=VALUES(pmdc_registration),
       graduation_university=VALUES(graduation_university), graduation_year=VALUES(graduation_year),
       additional_qualifications=VALUES(additional_qualifications), years_experience=VALUES(years_experience),
       specializations=VALUES(specializations), introduction=VALUES(introduction), personal_story=VALUES(personal_story),
       awards=VALUES(awards), professional_memberships=VALUES(professional_memberships), photo_url=VALUES(photo_url),
       photo_alt=VALUES(photo_alt), intro_video_url=VALUES(intro_video_url),
       clinic_tour_video_url=VALUES(clinic_tour_video_url), certificate_urls=VALUES(certificate_urls)`,
    [profile.published ? 1 : 0, profile.full_name, profile.designation, profile.qualifications,
      profile.pmdc_registration, profile.graduation_university, profile.graduation_year,
      profile.additional_qualifications, profile.years_experience, JSON.stringify(profile.specializations),
      profile.introduction, profile.personal_story, JSON.stringify(profile.awards),
      JSON.stringify(profile.professional_memberships), profile.photo_url, profile.photo_alt,
      profile.intro_video_url || null, profile.clinic_tour_video_url || '', JSON.stringify(profile.certificate_urls)],
  );
}
export async function deleteDentistProfile() {
  await getPool().execute(
    `INSERT INTO dentist_profile_settings
      (id, published, full_name, designation, qualifications, pmdc_registration, graduation_university,
       graduation_year, additional_qualifications, years_experience, specializations, introduction,
       personal_story, awards, professional_memberships, photo_url, photo_alt, intro_video_url,
       clinic_tour_video_url, certificate_urls)
     VALUES (1, 0, '', '', '', '', '', 0, '', 0, '[]', '', '', '[]', '[]', '', '', NULL, '', '[]')
     ON DUPLICATE KEY UPDATE published=0, full_name='', designation='', qualifications='',
       pmdc_registration='', graduation_university='', graduation_year=0, additional_qualifications='',
       years_experience=0, specializations='[]', introduction='', personal_story='', awards='[]',
       professional_memberships='[]', photo_url='', photo_alt='', intro_video_url=NULL,
       clinic_tour_video_url='', certificate_urls='[]'`
  );
}

export function getDentistVideoEmbedUrl(value: string) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0];
      return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const id = url.searchParams.get('v') || url.pathname.match(/^\/(?:embed|shorts)\/([^/?]+)/)?.[1];
      return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : null;
    }
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const id = url.pathname.match(/\/(?:video\/)?(\d+)/)?.[1];
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
  } catch { return null; }
  return null;
}

export function isSupportedDentistVideoUrl(value: string) {
  if (!value) return true;
  if (getDentistVideoEmbedUrl(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && /\.(?:mp4|webm)$/i.test(url.pathname);
  } catch { return false; }
}
