import { getPool } from '@/lib/db';
import type { RowDataPacket } from 'mysql2/promise';
import { DEFAULT_HERO_CONTENT, type HeroContent } from '@/lib/home-content-types';

type HeroRow = RowDataPacket & HeroContent;

export async function getHeroContent(): Promise<HeroContent> {
  const [rows] = await getPool().execute<HeroRow[]>('SELECT kicker, location, headline_first, headline_second, headline_emphasis, intro, primary_label, primary_url, secondary_label, secondary_url, footnote_title, footnote_text, immersive_kicker, immersive_first, immersive_second, hero_image_url, immersive_image_url, floating_label, floating_first, floating_second, floating_link_label, floating_link_url, side_note_first, side_note_second FROM site_hero_settings WHERE id = 1 LIMIT 1');
  return rows[0] ? { ...DEFAULT_HERO_CONTENT, ...rows[0] } : DEFAULT_HERO_CONTENT;
}

export async function saveHeroContent(content: HeroContent) {
  const columns = Object.keys(DEFAULT_HERO_CONTENT) as (keyof HeroContent)[];
  const values = columns.map(column => content[column]);
  const updates = columns.map(column => `${column} = VALUES(${column})`).join(', ');
  await getPool().execute(
    `INSERT INTO site_hero_settings (id, ${columns.join(', ')}) VALUES (1, ${columns.map(() => '?').join(', ')}) ON DUPLICATE KEY UPDATE ${updates}`,
    values,
  );
}
