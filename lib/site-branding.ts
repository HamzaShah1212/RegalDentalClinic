import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '@/lib/db';

export type SiteBranding = {
  hasCustomLogo: boolean;
  logoUrl: string | null;
  brandName: string;
  brandTagline: string;
  showText: boolean;
  updatedAt: string | null;
};

export const DEFAULT_SITE_BRANDING: SiteBranding = {
  hasCustomLogo: false,
  logoUrl: null,
  brandName: 'REGAL',
  brandTagline: 'DENTAL CLINIC',
  showText: true,
  updatedAt: null,
};

type BrandingMetaRow = RowDataPacket & {
  has_logo: number;
  brand_name: string;
  brand_tagline: string;
  show_text: number;
  updated_at: Date | string;
};

type BrandingBinaryRow = RowDataPacket & {
  logo_data: Buffer | null;
  logo_mime: string | null;
};

async function ensureBrandingTable() {
  const pool = getPool();
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS site_branding_settings (
      id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
      logo_data LONGBLOB NULL,
      logo_mime VARCHAR(100) NULL,
      brand_name VARCHAR(80) NOT NULL DEFAULT 'REGAL',
      brand_tagline VARCHAR(80) NOT NULL DEFAULT 'DENTAL CLINIC',
      show_text TINYINT(1) NOT NULL DEFAULT 1,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
}

export async function getSiteBranding(): Promise<SiteBranding> {
  try {
    const pool = getPool();
    const [rows] = await pool.execute<BrandingMetaRow[]>(
      'SELECT (logo_data IS NOT NULL AND OCTET_LENGTH(logo_data) > 0) AS has_logo, brand_name, brand_tagline, show_text, updated_at FROM site_branding_settings WHERE id = 1 LIMIT 1',
    );
    const row = rows[0];
    if (!row) return DEFAULT_SITE_BRANDING;
    const hasCustomLogo = Number(row.has_logo) === 1;
    const updatedDate = row.updated_at ? new Date(row.updated_at) : null;
    const version = updatedDate && !Number.isNaN(updatedDate.getTime()) ? updatedDate.getTime() : Date.now();
    return {
      hasCustomLogo,
      logoUrl: hasCustomLogo ? `/api/site-logo?v=${version}` : null,
      brandName: row.brand_name || 'REGAL',
      brandTagline: row.brand_tagline ?? 'DENTAL CLINIC',
      showText: Number(row.show_text) !== 0,
      updatedAt: updatedDate ? updatedDate.toISOString() : null,
    };
  } catch {
    return DEFAULT_SITE_BRANDING;
  }
}

export async function getSiteLogoBinary(): Promise<{ data: Buffer; mime: string } | null> {
  try {
    const [rows] = await getPool().execute<BrandingBinaryRow[]>(
      'SELECT logo_data, logo_mime FROM site_branding_settings WHERE id = 1 LIMIT 1',
    );
    const row = rows[0];
    if (!row?.logo_data || !row.logo_mime) return null;
    return { data: Buffer.from(row.logo_data), mime: row.logo_mime };
  } catch {
    return null;
  }
}

export async function saveSiteBranding(input: {
  logoData?: Buffer | null;
  logoMime?: string | null;
  brandName: string;
  brandTagline: string;
  showText: boolean;
}) {
  await ensureBrandingTable();
  const pool = getPool();
  if (input.logoData && input.logoMime) {
    await pool.execute(
      `INSERT INTO site_branding_settings (id, logo_data, logo_mime, brand_name, brand_tagline, show_text)
       VALUES (1, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         logo_data = VALUES(logo_data),
         logo_mime = VALUES(logo_mime),
         brand_name = VALUES(brand_name),
         brand_tagline = VALUES(brand_tagline),
         show_text = VALUES(show_text)`,
      [input.logoData, input.logoMime, input.brandName, input.brandTagline, input.showText ? 1 : 0],
    );
  } else {
    await pool.execute(
      `INSERT INTO site_branding_settings (id, brand_name, brand_tagline, show_text)
       VALUES (1, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         brand_name = VALUES(brand_name),
         brand_tagline = VALUES(brand_tagline),
         show_text = VALUES(show_text)`,
      [input.brandName, input.brandTagline, input.showText ? 1 : 0],
    );
  }
}

export async function resetSiteLogo() {
  await ensureBrandingTable();
  await getPool().execute(
    `INSERT INTO site_branding_settings (id, logo_data, logo_mime, brand_name, brand_tagline, show_text)
     VALUES (1, NULL, NULL, 'REGAL', 'DENTAL CLINIC', 1)
     ON DUPLICATE KEY UPDATE
       logo_data = NULL,
       logo_mime = NULL,
       brand_name = 'REGAL',
       brand_tagline = 'DENTAL CLINIC',
       show_text = 1`,
  );
}
