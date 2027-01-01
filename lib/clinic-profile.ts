import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '@/lib/db';

export type ClinicProfile = {
  published: boolean; establishment_year: number; clinic_history: string; mission: string; vision: string; usp: string;
  official_email: string; team_members: string[]; equipment: string[]; sterilization: string; emergency_services: string;
  consultation_fee: string; payment_methods: string[]; installment_options: string; parking: string;
  google_reviews_url: string; testimonials: string[]; gallery_images: string[]; clinic_blogs: string[];
  privacy_policy: string; cancellation_policy: string; tiktok_url: string; interior_photo_url: string;
  exterior_photo_url: string; team_photo_url: string; equipment_photo_url: string; sterilization_photo_url: string;
};

type Row = RowDataPacket & Omit<ClinicProfile, 'published' | 'team_members' | 'equipment' | 'payment_methods' | 'testimonials' | 'gallery_images' | 'clinic_blogs'> & {
  published: number; team_members: string; equipment: string; payment_methods: string; testimonials: string; gallery_images: string; clinic_blogs: string;
};

export const EMPTY_CLINIC_PROFILE: ClinicProfile = {
  published: true, establishment_year: 0, clinic_history: '', mission: '', vision: '', usp: '', official_email: '',
  team_members: [], equipment: [], sterilization: '', emergency_services: '', consultation_fee: '', payment_methods: [],
  installment_options: '', parking: '', google_reviews_url: '', testimonials: [], gallery_images: [], clinic_blogs: [],
  privacy_policy: '', cancellation_policy: '', tiktok_url: '', interior_photo_url: '', exterior_photo_url: '',
  team_photo_url: '', equipment_photo_url: '', sterilization_photo_url: '',
};

function parseList(value: string) { try { const parsed = JSON.parse(value || '[]'); return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []; } catch { return []; } }

export async function getClinicProfile(): Promise<ClinicProfile> {
  const [rows] = await getPool().execute<Row[]>(`SELECT * FROM clinic_profile_settings WHERE id = 1 LIMIT 1`);
  const row = rows[0]; if (!row) return EMPTY_CLINIC_PROFILE;
  return {
    published: Number(row.published) === 1, establishment_year: Number(row.establishment_year || 0), clinic_history: row.clinic_history || '',
    mission: row.mission || '', vision: row.vision || '', usp: row.usp || '', official_email: row.official_email || '',
    team_members: parseList(row.team_members), equipment: parseList(row.equipment), sterilization: row.sterilization || '',
    emergency_services: row.emergency_services || '', consultation_fee: row.consultation_fee || '', payment_methods: parseList(row.payment_methods),
    installment_options: row.installment_options || '', parking: row.parking || '', google_reviews_url: row.google_reviews_url || '',
    testimonials: parseList(row.testimonials), gallery_images: parseList(row.gallery_images), clinic_blogs: parseList(row.clinic_blogs),
    privacy_policy: row.privacy_policy || '', cancellation_policy: row.cancellation_policy || '', tiktok_url: row.tiktok_url || '',
    interior_photo_url: row.interior_photo_url || '', exterior_photo_url: row.exterior_photo_url || '', team_photo_url: row.team_photo_url || '',
    equipment_photo_url: row.equipment_photo_url || '', sterilization_photo_url: row.sterilization_photo_url || '',
  };
}

export async function saveClinicProfile(profile: ClinicProfile) {
  await getPool().execute(
    `INSERT INTO clinic_profile_settings
      (id,published,establishment_year,clinic_history,mission,vision,usp,official_email,team_members,equipment,sterilization,
       emergency_services,consultation_fee,payment_methods,installment_options,parking,google_reviews_url,testimonials,
       gallery_images,clinic_blogs,privacy_policy,cancellation_policy,tiktok_url,interior_photo_url,exterior_photo_url,
       team_photo_url,equipment_photo_url,sterilization_photo_url)
     VALUES (1,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
     ON DUPLICATE KEY UPDATE published=VALUES(published), establishment_year=VALUES(establishment_year), clinic_history=VALUES(clinic_history),
       mission=VALUES(mission), vision=VALUES(vision), usp=VALUES(usp), official_email=VALUES(official_email), team_members=VALUES(team_members),
       equipment=VALUES(equipment), sterilization=VALUES(sterilization), emergency_services=VALUES(emergency_services),
       consultation_fee=VALUES(consultation_fee), payment_methods=VALUES(payment_methods), installment_options=VALUES(installment_options),
       parking=VALUES(parking), google_reviews_url=VALUES(google_reviews_url), testimonials=VALUES(testimonials),
       gallery_images=VALUES(gallery_images), clinic_blogs=VALUES(clinic_blogs), privacy_policy=VALUES(privacy_policy),
       cancellation_policy=VALUES(cancellation_policy), tiktok_url=VALUES(tiktok_url), interior_photo_url=VALUES(interior_photo_url),
       exterior_photo_url=VALUES(exterior_photo_url), team_photo_url=VALUES(team_photo_url), equipment_photo_url=VALUES(equipment_photo_url),
       sterilization_photo_url=VALUES(sterilization_photo_url)`,
    [profile.published?1:0,profile.establishment_year,profile.clinic_history,profile.mission,profile.vision,profile.usp,
      profile.official_email,JSON.stringify(profile.team_members),JSON.stringify(profile.equipment),profile.sterilization,
      profile.emergency_services,profile.consultation_fee,JSON.stringify(profile.payment_methods),profile.installment_options,
      profile.parking,profile.google_reviews_url,JSON.stringify(profile.testimonials),JSON.stringify(profile.gallery_images),
      JSON.stringify(profile.clinic_blogs),profile.privacy_policy,profile.cancellation_policy,profile.tiktok_url,
      profile.interior_photo_url,profile.exterior_photo_url,profile.team_photo_url,profile.equipment_photo_url,profile.sterilization_photo_url]
  );
}
