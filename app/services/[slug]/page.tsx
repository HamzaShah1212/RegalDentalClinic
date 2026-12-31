import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MenuButton } from '@/components/Motion';
import { getPublishedServiceBySlug } from '@/lib/services';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = await getPublishedServiceBySlug(slug).catch(() => null);
  return service ? { title: `${service.title} in PWD, Rawalpindi`, description: service.description, alternates: { canonical: `/services/${slug}` } } : { title: 'Dental Service in PWD, Rawalpindi' };
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let service;
  try { service = await getPublishedServiceBySlug(slug); } catch { notFound(); }
  if (!service) notFound();

  const serviceData = { '@context': 'https://schema.org', '@type': 'Service', name: service.title, description: service.description, provider: { '@type': 'Dentist', name: 'Regal Dental Clinic', url: 'https://regaldentalclinic.com' }, areaServed: 'PWD, Rawalpindi', url: `https://regaldentalclinic.com/services/${service.slug}` };
  return <main className="gallery-page service-detail-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceData) }} />
    <header className="site-header gallery-header">
      <Link className="brand" href="/" aria-label="Regal Dental Clinic home"><span className="brand-symbol"><svg viewBox="0 0 40 40" fill="none"><path d="M20 34C17 28 8 23 8 15.5 8 10.8 11.1 8 15.3 8c2.4 0 4 1.1 4.7 3 1-2 2.8-3 5-3 4.1 0 7 2.9 7 7.2 0 6.8-8.8 13.4-12 18.8Z" stroke="currentColor" strokeWidth="1.65"/></svg></span><span className="brand-copy"><b>REGAL</b><small>DENTAL CLINIC</small></span></Link>
      <nav className="nav-links" id="primary-navigation" aria-label="Main navigation"><Link href="/#care">Treatments</Link><Link href="/dentist">Our dentist</Link><Link href="/before-after">Before & After</Link><Link href="/treatment-videos">Treatment videos</Link><Link href="/#approach">Your visit</Link><Link href="/#faq">FAQs</Link><Link href="/#contact">Contact</Link></nav>
      <Link className="nav-cta" href="/appointment">BOOK NOW <span aria-hidden="true">↗</span></Link>
      <button className="menu-button" aria-label="Open navigation menu" aria-controls="primary-navigation" aria-expanded="false"><i></i><i></i></button><MenuButton />
    </header>
    <section className="service-detail-hero">
      <div className="service-detail-copy"><Link className="service-back" href="/#care">← ALL TREATMENTS</Link><span className="gallery-kicker">{service.code} · REGAL DENTAL CLINIC</span><h1>{service.title}</h1><p className="service-detail-lead">{service.description}</p><div className="service-detail-tags">{service.tags.map(tag => <span key={tag}>{tag}</span>)}</div><Link className="button button-light" href={`/appointment?treatment=${encodeURIComponent(service.title)}`}>Ask about this treatment <span aria-hidden="true">↗</span></Link></div>
      <div className="service-detail-image"><img src={service.image_url} alt={service.image_alt} /><span>{service.symbol} · {service.code}</span></div>
    </section>
    <section className="service-detail-body"><span className="gallery-kicker">WHAT TO KNOW</span><h2>About this <em>treatment.</em></h2><div>{service.details.split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div><aside><b>Your care is personal.</b><p>Your dentist will assess your needs and explain suitable options, visits, costs, and aftercare. Treatment suitability and results vary by person.</p></aside></section>
    <footer className="site-footer gallery-footer"><Link className="brand" href="/"><span className="brand-symbol"><svg viewBox="0 0 40 40" fill="none"><path d="M20 34C17 28 8 23 8 15.5 8 10.8 11.1 8 15.3 8c2.4 0 4 1.1 4.7 3 1-2 2.8-3 5-3 4.1 0 7 2.9 7 7.2 0 6.8-8.8 13.4-12 18.8Z" stroke="currentColor" strokeWidth="1.65"/></svg></span><span className="brand-copy"><b>REGAL</b><small>DENTAL CLINIC</small></span></Link><Link href="/#care">ALL TREATMENTS</Link><Link href="/appointment">BOOK A VISIT</Link><Link href="/">BACK TO HOME ↑</Link></footer>
  </main>;
}
