import { getPool } from '@/lib/db';
import type { RowDataPacket } from 'mysql2/promise';

export type ServiceRecord = {
  id: number;
  slug: string;
  code: string;
  title: string;
  description: string;
  details: string;
  treatment_price?: string;
  treatment_duration?: string;
  required_visits?: string;
  aftercare?: string;
  warranty_policy?: string;
  tags: string[];
  tone: string;
  symbol: string;
  image_url: string;
  image_alt: string;
  sort_order: number;
  published: 0 | 1;
};

type ServiceRow = RowDataPacket & Omit<ServiceRecord, 'tags'> & { tags: string };
const serviceSelect = 'id, slug, code, title, description, details, treatment_price, treatment_duration, required_visits, aftercare, warranty_policy, tags, tone, symbol, image_url, image_alt, sort_order, published';

// Public service pages stay available before the services table is seeded.
// Once published rows exist, the database remains the source of truth.
const defaultServices: ServiceRecord[] = [
  { id: -1, slug: 'smile-transformation', code: 'A FRESH START', title: 'Smile transformation', description: 'Thinking about a change? Your dentist can assess your smile, explain suitable cosmetic options, and shape a plan around your goals.', details: 'Start with a conversation about what you would like to change and what matters to you. Your dentist can assess your smile and explain suitable options, timing, and care.', tags: ['Smile assessment', 'Cosmetic options', 'Personalised plan'], tone: 'sage', symbol: '✳', image_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=88', image_alt: 'Portrait of a smiling woman', sort_order: 1, published: 1 },
  { id: -2, slug: 'tooth-coloured-fillings', code: 'SMALL FIX, BIG RELIEF', title: 'Tooth-coloured fillings', description: 'A filling may help restore a tooth’s shape and function. We explain what we find and discuss options before treatment starts.', details: 'Your dentist will examine the tooth, explain the findings, and discuss whether a tooth-coloured filling or another restoration may be suitable. They will also explain the steps and aftercare.', tags: ['Tooth repair', 'Filling options', 'Clear next steps'], tone: 'cream', symbol: '◌', image_url: 'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?auto=format&fit=crop&w=1200&q=88', image_alt: 'Dental professional helping a patient', sort_order: 2, published: 1 },
  { id: -3, slug: 'check-ups-and-cleaning', code: 'PREVENT & PROTECT', title: 'Check-ups & cleaning', description: 'A check-up gives you a clearer picture of your teeth and gums. Cleaning can support your daily oral-care routine.', details: 'Regular check-ups help your dentist review your teeth and gums and discuss any changes. Cleaning and scaling may help remove plaque and tartar build-up, alongside your daily care routine.', tags: ['Dental check-up', 'Cleaning & scaling', 'Gum health'], tone: 'rose', symbol: '⌁', image_url: 'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=1200&q=88', image_alt: 'Close-up of a dental check-up', sort_order: 3, published: 1 },
  { id: -4, slug: 'root-canal-treatment', code: 'KEEP YOUR TOOTH', title: 'Root canal treatment', description: 'If the inner part of a tooth is affected, root canal treatment may help treat it and preserve the tooth.', details: 'Your dentist will assess the tooth and explain whether root canal treatment may be suitable. They will talk through the treatment stages, expected visits, and aftercare before you decide.', tags: ['Tooth assessment', 'Treatment explained', 'Aftercare guidance'], tone: 'blue', symbol: '◎', image_url: 'https://images.unsplash.com/photo-1606265752439-1f18756aa9fc?auto=format&fit=crop&w=1200&q=88', image_alt: 'Dental treatment in a modern clinic', sort_order: 4, published: 1 },
  { id: -5, slug: 'dental-crowns', code: 'PROTECT A WEAKENED TOOTH', title: 'Dental crowns', description: 'A crown covers a tooth to help restore its shape and protect it when it has been weakened or extensively restored. Your dentist will explain the recommendation and the steps involved.', details: 'A dental crown is a restoration that covers a tooth. Your dentist may discuss one when a tooth has been weakened or extensively restored. They will assess your tooth, explain the available options and visits, and discuss care after treatment.', tags: ['Tooth protection', 'Crown options', 'Planned visits'], tone: 'gold', symbol: '◒', image_url: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=88', image_alt: 'Modern dental care room', sort_order: 5, published: 1 },
  { id: -6, slug: 'dental-bridges', code: 'FILL THE SPACE', title: 'Dental bridges', description: 'A bridge is one option a dentist may discuss for replacing a missing tooth. Suitability depends on your mouth and neighbouring teeth.', details: 'A dental bridge may be considered as one way to replace a missing tooth. Your dentist will assess your mouth and neighbouring teeth, explain suitable options, and discuss maintenance.', tags: ['Missing tooth', 'Replacement option', 'Individual assessment'], tone: 'green', symbol: '⌂', image_url: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=1200&q=88', image_alt: 'Dental care for a restored smile', sort_order: 6, published: 1 },
  { id: -7, slug: 'dental-implants', code: 'A FIXED REPLACEMENT OPTION', title: 'Dental implants', description: 'An implant may be considered when replacing a missing tooth. Your dentist can explain whether this option may suit you.', details: 'Implant treatment involves an assessment and planning. Your dentist can review your oral health, explain the process and alternatives, and discuss whether an implant may suit your needs.', tags: ['Missing tooth', 'Implant consultation', 'Care plan'], tone: 'sage', symbol: '◉', image_url: 'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=1200&q=88', image_alt: 'Implant consultation at a dental clinic', sort_order: 7, published: 1 },
  { id: -8, slug: 'implant-crowns', code: 'RESTORE & MAINTAIN', title: 'Implant crowns', description: 'An implant crown is the visible tooth-shaped restoration placed as part of implant care.', details: 'An implant crown is the visible, tooth-shaped restoration used as part of implant care. Your dentist will guide you through treatment stages, maintenance, and follow-up.', tags: ['Implant restoration', 'Treatment stages', 'Long-term care'], tone: 'rose', symbol: '◒', image_url: 'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?auto=format&fit=crop&w=1200&q=88', image_alt: 'Dental professional discussing tooth restoration', sort_order: 8, published: 1 },
];

function mapService(row: ServiceRow): ServiceRecord {
  let tags: string[] = [];
  try { const decoded: unknown = JSON.parse(row.tags); if (Array.isArray(decoded)) tags = decoded.filter((tag): tag is string => typeof tag === 'string'); } catch { tags = row.tags.split(',').map(tag => tag.trim()).filter(Boolean); }
  const { tags: _tags, ...rest } = row;
  return { ...rest, tags };
}

export async function getPublishedServices() {
  const [rows] = await getPool().execute<ServiceRow[]>(`SELECT ${serviceSelect} FROM services WHERE published = 1 ORDER BY sort_order ASC, id ASC`);
  return rows.length ? rows.map(mapService) : defaultServices;
}

export async function getAdminServices() {
  const [rows] = await getPool().execute<ServiceRow[]>(`SELECT ${serviceSelect} FROM services ORDER BY sort_order ASC, id ASC`);
  return rows.map(mapService);
}

export async function getPublishedServiceBySlug(slug: string) {
  try {
    const pool = getPool();
    const [rows] = await pool.execute<ServiceRow[]>(`SELECT ${serviceSelect} FROM services WHERE slug = ? AND published = 1 LIMIT 1`, [slug]);
    if (rows[0]) return mapService(rows[0]);
    const [publishedRows] = await pool.execute<Array<RowDataPacket & { total: number }>>('SELECT COUNT(*) AS total FROM services WHERE published = 1');
    return Number(publishedRows[0]?.total ?? 0) === 0 ? defaultServices.find(service => service.slug === slug) ?? null : null;
  } catch {
    return defaultServices.find(service => service.slug === slug) ?? null;
  }
}
