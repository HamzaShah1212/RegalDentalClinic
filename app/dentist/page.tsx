import Link from 'next/link';
import { MenuButton } from '@/components/Motion';
import { getDentistProfile, getDentistVideoEmbedUrl } from '@/lib/dentist-profile';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Our Dentist | Regal Dental Clinic PWD, Rawalpindi',
  description: 'Meet our experienced dental professional at Regal Dental Clinic in PWD, Rawalpindi. Learn about qualifications, PMDC registration, and specializations.',
  alternates: { canonical: '/dentist' },
};

function Arrow() { return <span aria-hidden="true">↗</span>; }

export default async function DentistPage() {
  let dentistProfile = null;
  let databaseUnavailable = false;
  try {
    dentistProfile = await getDentistProfile();
  } catch {
    databaseUnavailable = true;
  }

  return <main className="gallery-page dentist-profile-page">
    <header className="site-header gallery-header">
      <Link className="brand" href="/" aria-label="Regal Dental Clinic home">
        <span className="brand-symbol"><svg viewBox="0 0 40 40" fill="none"><path d="M20 34C17 28 8 23 8 15.5 8 10.8 11.1 8 15.3 8c2.4 0 4 1.1 4.7 3 1-2 2.8-3 5-3 4.1 0 7 2.9 7 7.2 0 6.8-8.8 13.4-12 18.8Z" stroke="currentColor" strokeWidth="1.65"/><path d="M13 19c3 2 6 2.5 9 .5 2-1.4 3.4-2.1 5.2-1.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg></span>
        <span className="brand-copy"><b>REGAL</b><small>DENTAL CLINIC</small></span>
      </Link>
      <nav className="nav-links" id="primary-navigation" aria-label="Main navigation">
        <Link href="/#care">Treatments</Link>
        <Link href="/dentist" aria-current="page">Our dentist</Link>
        <Link href="/before-after">Before & After</Link>
        <Link href="/treatment-videos">Treatment videos</Link>
        <Link href="/#approach">About</Link>
        <Link href="/#faq">FAQs</Link>
        <Link href="/#contact">Contact</Link>
      </nav>
      <Link className="nav-cta" href="/appointment">BOOK NOW <Arrow /></Link>
      <button className="menu-button" aria-label="Open navigation menu" aria-controls="primary-navigation" aria-expanded="false"><i></i><i></i></button>
      <MenuButton />
    </header>

    <section className="gallery-hero dentist-profile-hero">
      <span className="gallery-kicker">REGAL DENTAL CLINIC · PWD, RAWALPINDI</span>
      <h1>Meet our dentist.<br /><em>Care starts with a conversation.</em></h1>
      <p>Get to know our qualified dental professional, clinical experience, PMDC verification, and specializations in restorative and cosmetic care.</p>
      <span className="gallery-hero-mark" aria-hidden="true">✳</span>
    </section>

    <section className="treatment-video-list" style={{ padding: '60px 10.2% 100px' }} aria-label="Dentist Profile">
      {!dentistProfile || !dentistProfile.published ? (
        <div className="gallery-empty">
          <span>{databaseUnavailable ? 'PROFILE UNAVAILABLE' : 'DENTIST PROFILE · MANAGED BY REGAL'}</span>
          <h2>{databaseUnavailable ? 'Dentist profile could not load right now.' : 'Dentist profile is being updated.'}</h2>
          <p>{databaseUnavailable ? 'Please check back soon.' : 'The clinic team is currently updating the dentist details. Please check back soon or contact the clinic for inquiries.'}</p>
          <Link href="/appointment">Book an appointment ↗</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 420px) minmax(0, 1fr)', gap: '48px', alignItems: 'start' }}>
          <div style={{ background: '#102f28', border: '1px solid #31564a', overflow: 'hidden', position: 'sticky', top: '100px' }}>
            {dentistProfile.photo_url ? (
              <img src={dentistProfile.photo_url} alt={dentistProfile.photo_alt || dentistProfile.full_name} style={{ width: '100%', height: '480px', objectFit: 'cover' }} loading="eager" />
            ) : (
              <div style={{ width: '100%', height: '480px', background: '#153f36', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#d5b775', fontSize: '14px', letterSpacing: '2px' }}>REGAL DENTAL</div>
            )}
            <div style={{ padding: '16px 20px', background: '#0a231d', borderTop: '1px solid #27443a', fontSize: '8px', letterSpacing: '1.5px', color: '#d5b775', fontWeight: 700 }}>
              REGAL DENTAL CLINIC · PWD, RAWALPINDI
            </div>
          </div>

          <div style={{ background: '#102f28', border: '1px solid #31564a', padding: '40px' }}>
            <div className="section-label" style={{ marginBottom: '16px' }}><span>PROFESSIONAL PROFILE</span><span>VERIFIED CLINICAL CARE</span></div>
            <h2 style={{ font: '600 36px/1.1 var(--display)', letterSpacing: '-1px', color: '#f3f0e6', margin: '0 0 10px 0' }}>{dentistProfile.full_name}</h2>
            <p style={{ font: '500 15px/1.5 var(--body)', color: '#d2b271', margin: '0 0 24px 0' }}>{dentistProfile.qualifications}</p>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '28px', padding: '20px', background: '#0d2c25', border: '1px solid #284c40' }}>
              <div>
                <span style={{ display: 'block', fontSize: '7px', letterSpacing: '1.3px', color: '#8fa094', marginBottom: '4px' }}>PMDC REGISTRATION</span>
                <b style={{ font: '600 14px var(--display)', color: '#f3f0e6' }}>{dentistProfile.pmdc_registration || 'Verified'}</b>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: '7px', letterSpacing: '1.3px', color: '#8fa094', marginBottom: '4px' }}>YEARS OF EXPERIENCE</span>
                <b style={{ font: '600 14px var(--display)', color: '#f3f0e6' }}>{dentistProfile.years_experience}+ Years</b>
              </div>
            </div>

            {dentistProfile.introduction && (
              <div style={{ marginBottom: '28px' }}>
                <h3 style={{ font: '600 12px var(--display)', letterSpacing: '1px', color: '#d5b775', textTransform: 'uppercase', marginBottom: '10px' }}>About the Dentist</h3>
                <p style={{ font: '400 13px/1.8 var(--body)', color: '#c4d0c5', margin: 0, whiteSpace: 'pre-line' }}>{dentistProfile.introduction}</p>
              </div>
            )}

            {dentistProfile.specializations.length > 0 && (
              <div style={{ marginBottom: '32px' }}>
                <span style={{ display: 'block', fontSize: '8px', letterSpacing: '1.3px', color: '#d5b775', fontWeight: 700, marginBottom: '12px' }}>AREAS OF PRACTICE</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {dentistProfile.specializations.map(specialty => (
                    <span key={specialty} style={{ background: '#18473a', border: '1px solid #346355', color: '#e2decb', padding: '6px 12px', fontSize: '9px', fontWeight: 600, letterSpacing: '.5px' }}>
                      {specialty}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {dentistProfile.intro_video_url && (
              <div>
                <span style={{ display: 'block', fontSize: '8px', letterSpacing: '1.3px', color: '#d5b775', fontWeight: 700, marginBottom: '12px' }}>INTRODUCTION VIDEO</span>
                <div style={{ width: '100%', aspectRatio: '16/9', background: '#081f1a', border: '1px solid #284c40', overflow: 'hidden' }}>
                  {getDentistVideoEmbedUrl(dentistProfile.intro_video_url) ? (
                    <iframe src={getDentistVideoEmbedUrl(dentistProfile.intro_video_url)!} style={{ width: '100%', height: '100%', border: 0 }} title={`Introduction from ${dentistProfile.full_name}`} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
                  ) : (
                    <video controls playsInline preload="metadata" style={{ width: '100%', height: '100%', objectFit: 'cover' }}>
                      <source src={dentistProfile.intro_video_url} />
                      Your browser does not support video playback.
                    </video>
                  )}
                </div>
              </div>
            )}

            <div style={{ marginTop: '36px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
              <Link href="/appointment" className="button button-dark" style={{ background: '#d0ad68', color: '#102d25', padding: '14px 22px', fontSize: '9px', fontWeight: 700, letterSpacing: '.7px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                Book Appointment <Arrow />
              </Link>
              <a href="https://wa.me/923459477068" target="_blank" rel="noreferrer" style={{ background: '#185142', color: '#f2f0e6', border: '1px solid #315148', padding: '14px 22px', fontSize: '9px', fontWeight: 700, letterSpacing: '.7px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                WhatsApp Regal <Arrow />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>

    <footer className="site-footer gallery-footer">
      <Link className="brand" href="/">
        <span className="brand-symbol"><svg viewBox="0 0 40 40" fill="none"><path d="M20 34C17 28 8 23 8 15.5 8 10.8 11.1 8 15.3 8c2.4 0 4 1.1 4.7 3 1-2 2.8-3 5-3 4.1 0 7 2.9 7 7.2 0 6.8-8.8 13.4-12 18.8Z" stroke="currentColor" strokeWidth="1.65"/></svg></span>
        <span className="brand-copy"><b>REGAL</b><small>DENTAL CLINIC</small></span>
      </Link>
      <span>Thoughtful care. Brighter days.</span>
      <Link href="/before-after">BEFORE & AFTER</Link>
      <Link href="/treatment-videos">TREATMENT VIDEOS</Link>
      <Link href="/">BACK TO HOME ↑</Link>
    </footer>
  </main>;
}
