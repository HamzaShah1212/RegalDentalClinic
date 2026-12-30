import type { MetadataRoute } from 'next';

const base = 'https://regaldentalclinic.com';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: base, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/appointment`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/before-after`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/treatment-videos`, changeFrequency: 'monthly', priority: 0.6 },
    ...['smile-transformation', 'tooth-coloured-fillings', 'check-ups-and-cleaning', 'root-canal-treatment', 'dental-crowns', 'dental-bridges', 'dental-implants', 'implant-crowns'].map(slug => ({
      url: `${base}/services/${slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ];
}
