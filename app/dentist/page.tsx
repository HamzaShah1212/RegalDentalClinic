import Link from 'next/link';
import { MenuButton } from '@/components/Motion';
import BrandLogo from '@/components/BrandLogo';
import { getSiteBranding } from '@/lib/site-branding';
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

  const branding = await getSiteBranding();
  return <main className="gallery-page dentist-profile-page">
    <header className="site-header gallery-header">
      <BrandLogo href="/" ariaLabel="Regal Dental Clinic home" branding={branding} />
      <nav className="nav-links" id="primary-navigation" aria-label="Main navigation">
        <Link href="/#care">Treatments</Link>
        <Link href="/dentist" aria-current="page">Our dentist</Link>
        <Link href="/before-after">Before & After</Link>
        <Link href="/treatment-videos">Treatment videos</Link>
        <Link href="/gallery">Gallery</Link>
        <Link href="/blogs">Dental blogs</Link>
        <Link href="/privacy-policy">Privacy</Link>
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

    <section className="treatment-video-list dentist-profile-section" aria-label="Dentist Profile">
      {!dentistProfile || !dentistProfile.published ? (
        <div className="gallery-empty">
          <span>{databaseUnavailable ? 'PROFILE UNAVAILABLE' : 'DENTIST PROFILE · MANAGED BY REGAL'}</span>
          <h2>{databaseUnavailable ? 'Dentist profile could not load right now.' : 'Dentist profile is being updated.'}</h2>
          <p>{databaseUnavailable ? 'Please check back soon.' : 'The clinic team is currently updating the dentist details. Please check back soon or contact the clinic for inquiries.'}</p>
          <Link href="/appointment">Book an appointment ↗</Link>
        </div>
      ) : (
        <div className="dentist-profile-grid">
          <div className="dentist-profile-photo">
            {dentistProfile.photo_url ? (
              <img src={dentistProfile.photo_url} alt={dentistProfile.photo_alt || dentistProfile.full_name} loading="eager" />
            ) : (
              <div className="dentist-profile-photo-placeholder">REGAL DENTAL</div>
            )}
            <div style={{ padding: '16px 20px', background: '#0a231d', borderTop: '1px solid #27443a', fontSize: '8px', letterSpacing: '1.5px', color: '#d5b775', fontWeight: 700 }}>
              REGAL DENTAL CLINIC · PWD, RAWALPINDI
            </div>
          </div>

          <div className="dentist-profile-card">
            <div className="section-label" style={{ marginBottom: '16px' }}><span>PROFESSIONAL PROFILE</span><span>VERIFIED CLINICAL CARE</span></div>
            <h2 style={{ font: '600 36px/1.1 var(--display)', letterSpacing: '-1px', color: '#f3f0e6', margin: '0 0 10px 0' }}>{dentistProfile.full_name}</h2>
            {dentistProfile.designation && <p style={{ font: '700 10px/1.5 var(--body)', color: '#d5b775', letterSpacing: '1px', textTransform: 'uppercase', margin: '0 0 6px' }}>{dentistProfile.designation}</p>}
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
              {dentistProfile.graduation_university && <div><span style={{ display: 'block', fontSize: '7px', letterSpacing: '1.3px', color: '#8fa094', marginBottom: '4px' }}>GRADUATED FROM</span><b style={{ font: '600 14px var(--display)', color: '#f3f0e6' }}>{dentistProfile.graduation_university}{dentistProfile.graduation_year ? ` · ${dentistProfile.graduation_year}` : ''}</b></div>}
            </div>

            {dentistProfile.introduction && (
              <div style={{ marginBottom: '28px' }}>
                <h3 style={{ font: '600 12px var(--display)', letterSpacing: '1px', color: '#d5b775', textTransform: 'uppercase', marginBottom: '10px' }}>About the Dentist</h3>
                <p style={{ font: '400 13px/1.8 var(--body)', color: '#c4d0c5', margin: 0, whiteSpace: 'pre-line' }}>{dentistProfile.introduction}</p>
              </div>
            )}

            {dentistProfile.additional_qualifications && <div style={{ marginBottom: '28px' }}><h3 style={{ font: '600 12px var(--display)', letterSpacing: '1px', color: '#d5b775', textTransform: 'uppercase', marginBottom: '10px' }}>Additional Qualifications</h3><p style={{ font: '400 13px/1.8 var(--body)', color: '#c4d0c5', margin: 0, whiteSpace: 'pre-line' }}>{dentistProfile.additional_qualifications}</p></div>}
            {dentistProfile.personal_story && <div style={{ marginBottom: '28px' }}><h3 style={{ font: '600 12px var(--display)', letterSpacing: '1px', color: '#d5b775', textTransform: 'uppercase', marginBottom: '10px' }}>Professional Journey</h3><p style={{ font: '400 13px/1.8 var(--body)', color: '#c4d0c5', margin: 0, whiteSpace: 'pre-line' }}>{dentistProfile.personal_story}</p></div>}
            {dentistProfile.awards.length > 0 && <div style={{ marginBottom: '28px' }}><h3 style={{ font: '600 12px var(--display)', letterSpacing: '1px', color: '#d5b775', textTransform: 'uppercase', marginBottom: '10px' }}>Awards & Achievements</h3><ul style={{ margin: 0, paddingLeft: '18px', color: '#c4d0c5', fontSize: '12px', lineHeight: 2 }}>{dentistProfile.awards.map(item => <li key={item}>{item}</li>)}</ul></div>}
            {dentistProfile.professional_memberships.length > 0 && <div style={{ marginBottom: '28px' }}><h3 style={{ font: '600 12px var(--display)', letterSpacing: '1px', color: '#d5b775', textTransform: 'uppercase', marginBottom: '10px' }}>Professional Memberships</h3><div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>{dentistProfile.professional_memberships.map(item => <span key={item} style={{ border: '1px solid #4c6959', padding: '7px 10px', color: '#d8ded5', fontSize: '9px' }}>{item}</span>)}</div></div>}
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
      <BrandLogo href="/" ariaLabel="Regal Dental Clinic home" branding={branding} />
      <span>Thoughtful care. Brighter days.</span>
      <Link href="/before-after">BEFORE & AFTER</Link>
      <Link href="/treatment-videos">TREATMENT VIDEOS</Link>
      <Link href="/">BACK TO HOME ↑</Link>
    </footer>
  </main>;
}
