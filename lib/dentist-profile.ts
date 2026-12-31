import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '@/lib/db';

export type DentistProfile = {
  published: boolean;
  full_name: string;
  qualifications: string;
  pmdc_registration: string;
  years_experience: number;
  specializations: string[];
  introduction: string;
  photo_url: string;
  photo_alt: string;
  intro_video_url: string;
};

type DentistProfileRow = RowDataPacket & Omit<DentistProfile, 'published' | 'specializations' | 'intro_video_url'> & {
  published: number;
  specializations: string;
  intro_video_url: string | null;
};

export const EMPTY_DENTIST_PROFILE: DentistProfile = {
  published: false,
  full_name: '',
  qualifications: '',
  pmdc_registration: '',
  years_experience: 0,
  specializations: [],
  introduction: '',
  photo_url: '',
  photo_alt: '',
  intro_video_url: '',
};

export async function getDentistProfile(): Promise<DentistProfile> {
  const [rows] = await getPool().execute<DentistProfileRow[]>(
    'SELECT published, full_name, qualifications, pmdc_registration, years_experience, specializations, introduction, photo_url, photo_alt, intro_video_url FROM dentist_profile_settings WHERE id = 1 LIMIT 1',
  );
  const row = rows[0];
  if (!row) return EMPTY_DENTIST_PROFILE;
  let specializations: string[] = [];
  try {
    const parsed: unknown = JSON.parse(row.specializations || '[]');
    if (Array.isArray(parsed)) specializations = parsed.filter((item): item is string => typeof item === 'string');
  } catch { specializations = []; }
  return {
    published: Number(row.published) === 1,
    full_name: row.full_name,
    qualifications: row.qualifications,
    pmdc_registration: row.pmdc_registration,
    years_experience: Number(row.years_experience),
    specializations,
    introduction: row.introduction,
    photo_url: row.photo_url,
    photo_alt: row.photo_alt,
    intro_video_url: row.intro_video_url || '',
  };
}

export async function saveDentistProfile(profile: DentistProfile) {
  await getPool().execute(
    `INSERT INTO dentist_profile_settings
      (id, published, full_name, qualifications, pmdc_registration, years_experience, specializations, introduction, photo_url, photo_alt, intro_video_url)
     VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE published = VALUES(published), full_name = VALUES(full_name), qualifications = VALUES(qualifications),
       pmdc_registration = VALUES(pmdc_registration), years_experience = VALUES(years_experience), specializations = VALUES(specializations),
       introduction = VALUES(introduction), photo_url = VALUES(photo_url), photo_alt = VALUES(photo_alt), intro_video_url = VALUES(intro_video_url)`,
    [profile.published ? 1 : 0, profile.full_name, profile.qualifications, profile.pmdc_registration, profile.years_experience,
      JSON.stringify(profile.specializations), profile.introduction, profile.photo_url, profile.photo_alt, profile.intro_video_url || null],
  );
}
export async function deleteDentistProfile() {
  await getPool().execute(
    `INSERT INTO dentist_profile_settings
      (id, published, full_name, qualifications, pmdc_registration, years_experience, specializations, introduction, photo_url, photo_alt, intro_video_url)
     VALUES (1, 0, '', '', '', 0, '[]', '', '', '', NULL)
     ON DUPLICATE KEY UPDATE published = 0, full_name = '', qualifications = '',
       pmdc_registration = '', years_experience = 0, specializations = '[]',
       introduction = '', photo_url = '', photo_alt = '', intro_video_url = NULL`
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
