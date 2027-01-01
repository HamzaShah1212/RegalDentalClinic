export type ServiceInput = { slug?: unknown; code?: unknown; title?: unknown; description?: unknown; details?: unknown; treatmentPrice?: unknown; treatmentDuration?: unknown; requiredVisits?: unknown; aftercare?: unknown; warrantyPolicy?: unknown; tags?: unknown; tone?: unknown; symbol?: unknown; imageUrl?: unknown; imageAlt?: unknown; sortOrder?: unknown; published?: unknown };
const tones = ['sage', 'cream', 'rose', 'blue', 'gold', 'green'] as const;
const slugify = (value: string) => value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 180);

export function cleanServiceInput(body: ServiceInput) {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const code = typeof body.code === 'string' ? body.code.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const details = typeof body.details === 'string' ? body.details.trim() : '';
  const treatmentPrice = typeof body.treatmentPrice === 'string' ? body.treatmentPrice.trim() : '';
  const treatmentDuration = typeof body.treatmentDuration === 'string' ? body.treatmentDuration.trim() : '';
  const requiredVisits = typeof body.requiredVisits === 'string' ? body.requiredVisits.trim() : '';
  const aftercare = typeof body.aftercare === 'string' ? body.aftercare.trim() : '';
  const warrantyPolicy = typeof body.warrantyPolicy === 'string' ? body.warrantyPolicy.trim() : '';
  const slug = slugify(typeof body.slug === 'string' && body.slug.trim() ? body.slug.trim() : title);
  const tags = Array.isArray(body.tags) ? body.tags.filter((tag): tag is string => typeof tag === 'string').map(tag => tag.trim()).filter(Boolean).slice(0, 12) : [];
  const tone = typeof body.tone === 'string' && tones.includes(body.tone as typeof tones[number]) ? body.tone : 'sage';
  const symbol = typeof body.symbol === 'string' ? body.symbol.trim() : '';
  const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';
  const imageAlt = typeof body.imageAlt === 'string' ? body.imageAlt.trim() : '';
  const sortOrder = Number.isSafeInteger(body.sortOrder) ? Number(body.sortOrder) : 0;
  if (!title || title.length > 160 || !code || code.length > 100 || !description || description.length > 700 || !details || details.length > 12000 || !slug || slug.length > 180 || !symbol || symbol.length > 12 || !imageAlt || imageAlt.length > 200 || !tags.length || tags.some(tag => tag.length > 80) || sortOrder < 0 || sortOrder > 9999) return { error: 'Complete each service field and stay within the stated limits.' } as const;
  const isUploadedImage = /^\/uploads\/services\/[a-z0-9-]+\.(?:png|jpe?g|webp)$/i.test(imageUrl);
  if (!isUploadedImage) {
    try { if (new URL(imageUrl).protocol !== 'https:') throw new Error(); } catch { return { error: 'Service image must use an HTTPS URL or an uploaded service image.' } as const; }
  }
  return { value: { slug, code, title, description, details, treatmentPrice, treatmentDuration, requiredVisits, aftercare, warrantyPolicy, tags, tone, symbol, imageUrl, imageAlt, sortOrder, published: body.published === true ? 1 : 0 } } as const;
}
