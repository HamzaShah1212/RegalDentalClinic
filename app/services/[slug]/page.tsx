import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MenuButton } from '@/components/Motion';
import BrandLogo from '@/components/BrandLogo';
import { getSiteBranding } from '@/lib/site-branding';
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

  const branding = await getSiteBranding();
  const serviceData = { '@context': 'https://schema.org', '@type': 'Service', name: service.title, description: service.description, provider: { '@type': 'Dentist', name: 'Regal Dental Clinic', url: 'https://regaldentalclinic.com' }, areaServed: 'PWD, Rawalpindi', url: `https://regaldentalclinic.com/services/${service.slug}` };
  return <main className="gallery-page service-detail-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceData) }} />
    <header className="site-header gallery-header">
      <BrandLogo href="/" ariaLabel="Regal Dental Clinic home" branding={branding} />
      <nav className="nav-links" id="primary-navigation" aria-label="Main navigation"><Link href="/#care">Treatments</Link><Link href="/dentist">Our dentist</Link><Link href="/team">Our team</Link><Link href="/before-after">Before &amp; After</Link><Link href="/treatment-videos">Treatment videos</Link><Link href="/gallery">Gallery</Link><Link href="/blogs">Dental blogs</Link><Link href="/privacy-policy">Privacy</Link><Link href="/about">About</Link><Link href="/#faq">FAQs</Link><Link href="/#contact">Contact</Link></nav>
      <Link className="nav-cta" href="/appointment">BOOK NOW <span aria-hidden="true">↗</span></Link>
      <button className="menu-button" aria-label="Open navigation menu" aria-controls="primary-navigation" aria-expanded="false"><i></i><i></i></button><MenuButton />
    </header>
    <section className="service-detail-hero">
      <div className="service-detail-copy"><Link className="service-back" href="/#care">← ALL TREATMENTS</Link><span className="gallery-kicker">{service.code} · REGAL DENTAL CLINIC</span><h1>{service.title}</h1><p className="service-detail-lead">{service.description}</p><div className="service-detail-tags">{service.tags.map(tag => <span key={tag}>{tag}</span>)}</div><Link className="button button-light" href={`/appointment?treatment=${encodeURIComponent(service.title)}`}>Ask about this treatment <span aria-hidden="true">↗</span></Link></div>
      <div className="service-detail-image"><img src={service.image_url} alt={service.image_alt} /><span>{service.symbol} · {service.code}</span></div>
    </section>
    <section className="service-detail-body"><span className="gallery-kicker">WHAT TO KNOW</span><h2>About this <em>treatment.</em></h2><div>{service.details.split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div><aside><b>Your care is personal.</b><p>Your dentist will assess your needs and explain suitable options, visits, costs, and aftercare. Treatment suitability and results vary by person.</p></aside></section>
    {(service.treatment_price || service.treatment_duration || service.required_visits || service.aftercare || service.warranty_policy) && <section className="service-detail-body" style={{ borderTop: '1px solid #31564a' }}><span className="gallery-kicker">TREATMENT INFORMATION</span><div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '18px', marginTop: '20px' }}>{service.treatment_price && <aside><b>Treatment price</b><p>{service.treatment_price}</p></aside>}{service.treatment_duration && <aside><b>Estimated duration</b><p>{service.treatment_duration}</p></aside>}{service.required_visits && <aside><b>Required visits</b><p>{service.required_visits}</p></aside>}{service.aftercare && <aside><b>Aftercare</b><p>{service.aftercare}</p></aside>}{service.warranty_policy && <aside><b>Warranty policy</b><p>{service.warranty_policy}</p></aside>}</div></section>}
    <footer className="site-footer gallery-footer"><BrandLogo href="/" ariaLabel="Regal Dental Clinic home" branding={branding} /><Link href="/#care">ALL TREATMENTS</Link><Link href="/appointment">BOOK A VISIT</Link><Link href="/">BACK TO HOME ↑</Link></footer>
  </main>;
}
