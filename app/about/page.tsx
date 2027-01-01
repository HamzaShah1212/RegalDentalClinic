import Link from 'next/link';
import { MenuButton } from '@/components/Motion';
import BrandLogo from '@/components/BrandLogo';
import { getSiteBranding } from '@/lib/site-branding';
import { getClinicProfile } from '@/lib/clinic-profile';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'About Regal Dental Clinic',
  description: 'Learn about Regal Dental Clinic, our mission, vision, team, technology and approach to dental care in PWD, Islamabad and Rawalpindi.',
  alternates: { canonical: '/about' },
};

export default async function AboutPage() {
  const branding = await getSiteBranding();
  let clinic = null;
  try { clinic = await getClinicProfile(); } catch { /* Keep the page available while clinic settings are unavailable. */ }

  const photos = clinic ? [
    { url: clinic.interior_photo_url, label: 'Clinic interior' },
    { url: clinic.exterior_photo_url, label: 'Clinic exterior' },
    { url: clinic.team_photo_url, label: 'Our team' },
    { url: clinic.equipment_photo_url, label: 'Technology & equipment' },
  ].filter((item): item is { url: string; label: string } => Boolean(item.url)) : [];

  return <main className="gallery-page about-page">
    <header className="site-header gallery-header">
      <BrandLogo href="/" ariaLabel="Regal Dental Clinic home" branding={branding} />
      <nav className="nav-links" id="primary-navigation" aria-label="Main navigation"><Link href="/#care">Treatments</Link><Link href="/dentist">Our dentist</Link><Link href="/team">Our team</Link><Link href="/before-after">Before &amp; After</Link><Link href="/treatment-videos">Treatment videos</Link><Link href="/gallery">Gallery</Link><Link href="/blogs">Dental blogs</Link><Link href="/privacy-policy">Privacy</Link><Link href="/about" aria-current="page">About</Link><Link href="/#faq">FAQs</Link><Link href="/#contact">Contact</Link></nav>
      <Link className="nav-cta" href="/appointment">BOOK NOW <span>↗</span></Link>
      <button className="menu-button" aria-label="Open navigation menu" aria-controls="primary-navigation" aria-expanded="false"><i></i><i></i></button><MenuButton />
    </header>

    <section className="gallery-hero about-hero">
      <span className="gallery-kicker">ABOUT THE CLINIC · PWD, RAWALPINDI</span>
      <h1>Care designed around<br /><em>people, not just teeth.</em></h1>
      <p>Get to know Regal Dental Clinic, our approach, our values and the way we help patients make clear decisions about their care.</p>
      <span className="gallery-hero-mark" aria-hidden="true">R</span>
    </section>

    <section className="gallery-cases about-content">
      {clinic?.usp && <div className="about-intro"><span>WHY CHOOSE REGAL</span><h2>{clinic.usp}</h2></div>}

      {(clinic?.mission || clinic?.vision || clinic?.clinic_history) && <div className="about-grid">
        {clinic.clinic_history && <article><span>OUR STORY</span><p>{clinic.clinic_history}</p></article>}
        {clinic.mission && <article><span>OUR MISSION</span><p>{clinic.mission}</p></article>}
        {clinic.vision && <article><span>OUR VISION</span><p>{clinic.vision}</p></article>}
      </div>}

      {photos.length > 0 && <div className="about-photo-grid">{photos.slice(0, 4).map((photo, index) => <figure key={`${photo.url}-${index}`}><img src={photo.url} alt={photo.label} loading={index < 2 ? 'eager' : 'lazy'} /><figcaption>{photo.label}</figcaption></figure>)}</div>}

      {(clinic?.team_members.length || clinic?.equipment.length || clinic?.sterilization || clinic?.emergency_services) ? <div className="about-details-grid">
        {clinic.team_members.length > 0 && <article><span>OUR TEAM</span><ul>{clinic.team_members.map(item => <li key={item}>{item}</li>)}</ul></article>}
        {clinic.equipment.length > 0 && <article><span>ADVANCED TECHNOLOGY</span><ul>{clinic.equipment.map(item => <li key={item}>{item}</li>)}</ul></article>}
        {clinic.sterilization && <article><span>STERILIZATION & HYGIENE</span><p>{clinic.sterilization}</p></article>}
        {clinic.emergency_services && <article><span>EMERGENCY CARE</span><p>{clinic.emergency_services}</p></article>}
      </div> : null}

      {(clinic?.consultation_fee || clinic?.payment_methods.length || clinic?.installment_options || clinic?.parking) && <div className="about-details-grid">
        {clinic.consultation_fee && <article><span>CONSULTATION</span><p>{clinic.consultation_fee}</p></article>}
        {clinic.payment_methods.length > 0 && <article><span>PAYMENT OPTIONS</span><ul>{clinic.payment_methods.map(item => <li key={item}>{item}</li>)}</ul></article>}
        {clinic.installment_options && <article><span>INSTALLMENTS</span><p>{clinic.installment_options}</p></article>}
        {clinic.parking && <article><span>PARKING</span><p>{clinic.parking}</p></article>}
      </div>}

      {clinic?.testimonials && clinic.testimonials.length > 0 && <div className="about-testimonials"><span>PATIENT EXPERIENCES</span>{clinic.testimonials.slice(0, 4).map((item, index) => <blockquote key={`${item}-${index}`}>{item}</blockquote>)}</div>}

      <div className="about-actions">
        {clinic?.official_email && <a href={`mailto:${clinic.official_email}`}>EMAIL THE CLINIC <span>↗</span></a>}
        {clinic?.tiktok_url && <a href={clinic.tiktok_url} target="_blank" rel="noreferrer">FOLLOW ON TIKTOK <span>↗</span></a>}
        <Link href="/appointment">BOOK A VISIT <span>↗</span></Link>
      </div>
    </section>

    <footer className="site-footer gallery-footer">
      <BrandLogo href="/" ariaLabel="Regal Dental Clinic home" branding={branding} /><span>Thoughtful care. Brighter days.</span><Link href="/gallery">CLINIC GALLERY</Link><Link href="/privacy-policy">PRIVACY POLICY</Link><Link href="/">BACK TO HOME ↑</Link>
    </footer>
  </main>;
}
