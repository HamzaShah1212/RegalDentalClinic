import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '@/lib/db';

export type TeamMember = {
  id: number;
  full_name: string;
  designation: string;
  qualifications: string;
  biography: string;
  photo_url: string;
  photo_alt: string;
  sort_order: number;
  published: boolean;
};

type TeamMemberRow = RowDataPacket & Omit<TeamMember, 'published'> & { published: number };

function mapTeamMember(row: TeamMemberRow): TeamMember {
  return { ...row, published: Number(row.published) === 1 };
}

export async function getPublishedTeamMembers() {
  const [rows] = await getPool().execute<TeamMemberRow[]>(
    'SELECT id, full_name, designation, qualifications, biography, photo_url, photo_alt, sort_order, published FROM team_members WHERE published = 1 ORDER BY sort_order ASC, id ASC',
  );
  return rows.map(mapTeamMember);
}

export async function getAdminTeamMembers() {
  const [rows] = await getPool().execute<TeamMemberRow[]>(
    'SELECT id, full_name, designation, qualifications, biography, photo_url, photo_alt, sort_order, published FROM team_members ORDER BY sort_order ASC, id ASC',
  );
  return rows.map(mapTeamMember);
}
