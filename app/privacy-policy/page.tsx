import Link from 'next/link';
import { MenuButton } from '@/components/Motion';
import BrandLogo from '@/components/BrandLogo';
import { getSiteBranding } from '@/lib/site-branding';
import { getClinicProfile } from '@/lib/clinic-profile';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Privacy Policy', description: 'Privacy policy for Regal Dental Clinic website and patient enquiries.', alternates: { canonical: '/privacy-policy' } };

export default async function PrivacyPolicyPage() {
  const branding = await getSiteBranding();
  let policy = '';
  try { policy = (await getClinicProfile()).privacy_policy; } catch { /* Show an understated fallback if the database is unavailable. */ }
  return <main className="gallery-page">
    <header className="site-header gallery-header"><BrandLogo href="/" ariaLabel="Regal Dental Clinic home" branding={branding} /><nav className="nav-links" id="primary-navigation" aria-label="Main navigation"><Link href="/#care">Treatments</Link><Link href="/dentist">Our dentist</Link><Link href="/team">Our team</Link><Link href="/before-after">Before &amp; After</Link><Link href="/treatment-videos">Treatment videos</Link><Link href="/gallery">Gallery</Link><Link href="/blogs">Dental blogs</Link><Link href="/privacy-policy" aria-current="page">Privacy</Link><Link href="/about">About</Link><Link href="/#faq">FAQs</Link><Link href="/#contact">Contact</Link></nav><Link className="nav-cta" href="/appointment">BOOK NOW <span>↗</span></Link><button className="menu-button" aria-label="Open navigation menu" aria-controls="primary-navigation" aria-expanded="false"><i></i><i></i></button><MenuButton /></header>
    <section className="gallery-hero"><span className="gallery-kicker">REGAL DENTAL CLINIC · TRANSPARENCY</span><h1>Privacy policy.<br /><em>Your information matters.</em></h1><p>This page explains how information shared with the clinic may be used and protected.</p><span className="gallery-hero-mark" aria-hidden="true">◌</span></section>
    <section className="gallery-cases" aria-label="Privacy policy"><article style={{ maxWidth:'900px', background:'#102f28', border:'1px solid #31564a', padding:'clamp(24px,5vw,52px)' }}><span className="gallery-kicker">POLICY & INFORMATION</span>{policy ? <div style={{ marginTop:'24px', color:'#cbd5c9', fontSize:'12px', lineHeight:'1.9', whiteSpace:'pre-line' }}>{policy}</div> : <><h2 style={{ font:'600 34px/1.1 var(--display)', letterSpacing:'-1.5px', margin:'24px 0 12px', color:'#f3f0e6' }}>Privacy information is being updated.</h2><p style={{ color:'#cbd5c9', fontSize:'12px', lineHeight:'1.8' }}>Please contact the clinic at <a href="mailto:info@regaldentalclinic.com" style={{ color:'#d5b775' }}>info@regaldentalclinic.com</a> or WhatsApp <a href="https://wa.me/923459477068" style={{ color:'#d5b775' }}>0345 9477068</a> for questions about how your information is handled.</p></>}</article></section>
    <footer className="site-footer gallery-footer"><BrandLogo href="/" ariaLabel="Regal Dental Clinic home" branding={branding} /><span>Thoughtful care. Brighter days.</span><Link href="/gallery">CLINIC GALLERY</Link><Link href="/blogs">DENTAL BLOGS</Link><Link href="/">BACK TO HOME ↑</Link></footer>
  </main>;
}
