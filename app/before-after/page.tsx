import Link from 'next/link';
import { MenuButton } from '@/components/Motion';
import BrandLogo from '@/components/BrandLogo';
import { getSiteBranding } from '@/lib/site-branding';
import GalleryCompare from '@/components/GalleryCompare';
import { getPublishedCases } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Patient-Consented Before & After Smile Stories in PWD, Rawalpindi',
  description: 'Explore patient-consented before and after smile stories from Regal Dental Clinic in PWD, Rawalpindi.',
  alternates: { canonical: '/before-after' },
};

export default async function BeforeAfterPage() {
  let cases: Awaited<ReturnType<typeof getPublishedCases>> = [];
  let databaseUnavailable = false;
  try { cases = await getPublishedCases(); } catch { databaseUnavailable = true; }

  const branding = await getSiteBranding();
  return <main className="gallery-page">
    <header className="site-header gallery-header">
      <BrandLogo href="/" ariaLabel="Regal Dental Clinic home" branding={branding} />
      <nav className="nav-links" id="primary-navigation" aria-label="Main navigation"><Link href="/#care">Treatments</Link><Link href="/dentist">Our dentist</Link><Link href="/team">Our team</Link><Link href="/before-after" aria-current="page">Before &amp; After</Link><Link href="/treatment-videos">Treatment videos</Link><Link href="/gallery">Gallery</Link><Link href="/blogs">Dental blogs</Link><Link href="/privacy-policy">Privacy</Link><Link href="/about">About</Link><Link href="/#faq">FAQs</Link><Link href="/#contact">Contact</Link></nav>
      <Link className="nav-cta" href="/appointment">BOOK NOW <span aria-hidden="true">↗</span></Link>
      <button className="menu-button" aria-label="Open navigation menu" aria-controls="primary-navigation" aria-expanded="false"><i></i><i></i></button><MenuButton />
    </header>
    <section className="gallery-hero">
      <span className="gallery-kicker">REGAL DENTAL CLINIC · PWD, RAWALPINDI</span>
      <h1>Before & after.<br /><em>Every smile has a story.</em></h1>
      <p>Explore patient-consented smile stories and compare each case with the slider. Every treatment is personal, and individual results vary.</p>
      <span className="gallery-hero-mark" aria-hidden="true">✳</span>
    </section>
    <section className="gallery-cases" aria-label="Before and after cases">
      {cases.map(item => <GalleryCompare key={item.id} id={item.id} title={item.title} treatment={item.treatment} summary={item.summary} />)}
      {!cases.length && <div className="gallery-empty"><span>{databaseUnavailable ? 'THE GALLERY IS GETTING READY' : 'THE FIRST SMILE STORIES ARE ON THEIR WAY'}</span><h2>{databaseUnavailable ? 'Patient stories will appear here.' : 'New smiles, shared with care.'}</h2><p>{databaseUnavailable ? 'The gallery database is not available right now. Please check back soon.' : 'Our team is preparing patient-consented before and after stories. In the meantime, message us to talk about your own smile.'}</p><Link href="https://wa.me/923459477068" target="_blank" rel="noreferrer">Talk to the clinic ↗</Link></div>}
    </section>
    <section className="gallery-consent"><span>CARE, WITH CONSENT</span><p>Every photo is added by the clinic team and should only be published with the patient’s informed permission. A before and after image is one person’s story, not a promise of a particular result.</p></section>
    <footer className="site-footer gallery-footer"><BrandLogo href="/" ariaLabel="Regal Dental Clinic home" branding={branding} /><span>Thoughtful care. Brighter days.</span><Link href="/">BACK TO HOME ↑</Link></footer>
  </main>;
}
