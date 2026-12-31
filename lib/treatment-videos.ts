import { getPool } from '@/lib/db';
import type { RowDataPacket } from 'mysql2/promise';

export interface TreatmentVideo extends RowDataPacket {
  id: number;
  title: string;
  treatment: string;
  description: string | null;
  video_mime: string | null;
  original_filename?: string | null;
  video_url?: string | null;
  consent_confirmed?: 0 | 1;
  published?: 0 | 1;
  created_at: Date;
}

export async function getPublishedTreatmentVideos() {
  const [rows] = await getPool().execute<TreatmentVideo[]>(
    'SELECT id, title, treatment, description, video_mime, video_url, created_at FROM client_treatment_videos WHERE published = 1 AND consent_confirmed = 1 ORDER BY created_at DESC, id DESC',
  );
  return rows;
}

export async function getAdminTreatmentVideos() {
  const [rows] = await getPool().execute<TreatmentVideo[]>(
    'SELECT id, title, treatment, description, video_mime, original_filename, video_url, consent_confirmed, published, created_at FROM client_treatment_videos ORDER BY created_at DESC, id DESC',
  );
  return rows;
}
