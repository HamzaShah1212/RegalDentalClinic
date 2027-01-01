import type { MetadataRoute } from 'next';
import { getPublishedServices } from '@/lib/services';

export const dynamic = 'force-dynamic';

const base = 'https://regaldentalclinic.com';

const FALLBACK_SERVICE_SLUGS = [
  'dental-implants',
  'zirconium-veneers',
  'braces-clear-aligners',
  'root-canal-treatment',
  'dental-crowns',
  'dental-bridges',
  'tooth-coloured-fillings',
  'check-ups-and-cleaning',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let serviceSlugs = FALLBACK_SERVICE_SLUGS;
  try {
    const services = await getPublishedServices();
    if (services.length > 0) {
      serviceSlugs = services.map(service => service.slug);
    }
  } catch {
    // Keep fallback slugs if database is temporarily unavailable during build.
  }

  const now = new Date();
  return [
    { url: base, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/dentist`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/team`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/appointment`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/before-after`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/treatment-videos`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${base}/gallery`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/blogs`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${base}/privacy-policy`, lastModified: now, changeFrequency: 'yearly', priority: 0.5 },
    ...serviceSlugs.map(slug => ({
      url: `${base}/services/${slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ];
}
