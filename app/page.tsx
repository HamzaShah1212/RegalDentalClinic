import ToothScene from '@/components/ToothScene';
import { MenuButton, Motion } from '@/components/Motion';
import BrandLogo from '@/components/BrandLogo';
import { getSiteBranding } from '@/lib/site-branding';
import { getHeroContent } from '@/lib/home-content';
import { DEFAULT_HERO_CONTENT } from '@/lib/home-content-types';
import { getPublishedServices, type ServiceRecord } from '@/lib/services';
import { getDentistProfile, getDentistVideoEmbedUrl, type DentistProfile } from '@/lib/dentist-profile';
import ContactForm from '@/components/ContactForm';
import { getClinicProfile, EMPTY_CLINIC_PROFILE } from '@/lib/clinic-profile';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Regal Dental Clinic | Dentist in PWD, Islamabad & Rawalpindi',
  description: 'Regal Dental Clinic on Main PWD Road, Block C, Police Foundation, Islamabad & Rawalpindi. Dental implants, zirconium veneers, braces, clear aligners, root canals, crowns & cleanings. Mon–Sat 3:00 PM–9:00 PM.',
  alternates: { canonical: '/' },
};

export const dynamic = 'force-dynamic';

const faqs = [
  ['What can I expect at my first appointment?', 'Your visit starts with a conversation about your concerns and goals. Your dentist can assess your oral health, explain what they find in clear language, and discuss possible next steps with you.'],
  ['I feel nervous about dental treatment. What should I do?', 'Let the clinic know when you get in touch. You can share what makes you nervous, ask questions, and take the conversation at a pace that feels manageable.'],
  ['How do I book a visit?', 'Book online, call or WhatsApp 0345 9477068, or send us a message below. Clinic hours are Mon–Sat 3:00 PM – 9:00 PM (Morning & Sunday on call).'],
  ['How much will treatment cost?', 'Costs depend on your assessment and the treatment you choose. Ask the clinic for current fees and a clear treatment estimate before you decide.'],
];

function Arrow() { return <span aria-hidden="true">↗</span>; }

export default async function Home() {
  let heroContent = DEFAULT_HERO_CONTENT;
  try { heroContent = await getHeroContent(); } catch { /* Keep the built-in homepage copy until the content table is installed. */ }
  let visibleServices: Array<{ no: string; slug: string; code: string; title: string; desc: string; tags: string[]; tone: string; symbol: string; image: string; alt: string }> = [];
  try {
    const rows = await getPublishedServices();
    visibleServices = rows.map((item: ServiceRecord, index) => ({ no: String(index + 1).padStart(2, '0'), slug: item.slug, code: item.code, title: item.title, desc: item.description, tags: item.tags, tone: item.tone, symbol: item.symbol, image: item.image_url, alt: item.image_alt }));
  } catch { /* Hide the treatment list if published services are unavailable. */ }
  let clinicProfile = EMPTY_CLINIC_PROFILE;
  try { clinicProfile = await getClinicProfile(); } catch { /* Clinic profile is optional until migration 009 is installed. */ }
  let dentistProfile: DentistProfile | null = null;
  try {
    const profile = await getDentistProfile();
    if (profile.published) dentistProfile = profile;
  } catch { /* Keep the homepage available before migration 007 is installed. */ }
  const serviceTotal = String(visibleServices.length).padStart(2, '0');
  const heroImageIsIllustrative = heroContent.hero_image_url.includes('images.unsplash.com') || heroContent.immersive_image_url.includes('images.unsplash.com');

  const businessData = {
    '@context': 'https://schema.org',
    '@type': 'Dentist',
    name: 'Regal Dental Clinic',
    url: 'https://regaldentalclinic.com',
    telephone: '+923459477068',
    priceRange: '$$',
    medicalSpecialty: 'Dentistry',
    sameAs: [
      'https://instagram.com/regaldentalclinicpwd',
      'https://www.facebook.com/RegalDentalClinic/',
    ],
    hasMap: 'https://www.google.com/maps/place/Regal+Dental+Clinic+by+(Dental+Solutions),+Regal+Dental+Clinic,+Main+PWD+Rd,+Block+C+Police+Foundation,+Islamabad/data=!4m2!3m1!1s0x38dfecf940f7f7d7:0x16aa6230cf0ae84a',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Main PWD Road, Block C, Police Foundation',
      addressLocality: 'Islamabad',
      addressRegion: 'Islamabad Capital Territory',
      addressCountry: 'PK',
    },
    areaServed: ['PWD Islamabad', 'Police Foundation Islamabad', 'PWD Rawalpindi', 'Islamabad', 'Rawalpindi'],
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '15:00',
        closes: '21:00',
      },
    ],
    founder: {
      '@type': 'Person',
      name: dentistProfile?.full_name || 'Dr. Bilal',
      jobTitle: dentistProfile?.qualifications || 'Dentist (BDS)',
    },
    ...(visibleServices.length > 0
      ? {
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: 'Dental Treatments',
            itemListElement: visibleServices.map(service => ({
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: service.title,
                description: service.desc,
                url: `https://regaldentalclinic.com/services/${service.slug}`,
              },
            })),
          },
        }
      : {}),
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(([question, answer]) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: answer,
      },
    })),
  };

  const branding = await getSiteBranding();
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessData) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
    <Motion />
    <header className="site-header">
      <BrandLogo href="#top" ariaLabel="Regal Dental Clinic home" branding={branding} nativeAnchor />
      <nav className="nav-links" id="primary-navigation" aria-label="Main navigation"><a href="#care">Treatments</a><a href="/dentist">Our dentist</a><a href="/before-after">Before & After</a><a href="/treatment-videos">Treatment videos</a><a href="/gallery">Gallery</a><a href="/blogs">Dental blogs</a><a href="/privacy-policy">Privacy</a><a href="#approach">About</a><a href="#faq">FAQs</a><a href="#contact">Contact</a></nav>
      <a className="nav-cta" href="/appointment">BOOK NOW <Arrow /></a>
      <button className="menu-button" aria-label="Open navigation menu" aria-controls="primary-navigation" aria-expanded="false"><i></i><i></i></button>
      <MenuButton />
    </header>

    <main id="top">
      <section className="hero">
        <div className="hero-immersive" aria-hidden="true">
          <img src={heroContent.immersive_image_url} alt="" />
          <div className="hero-immersive-shade"></div>
          <div className="hero-immersive-copy"><span>{heroContent.immersive_kicker}</span>{heroImageIsIllustrative && <small className="hero-immersive-image-note">Illustrative image</small>}<strong>{heroContent.immersive_first}<br /><em>{heroContent.immersive_second}</em></strong></div>
        </div>
        <div className="hero-copy">
          <div className="kicker"><span className="kicker-dot"></span> {heroContent.kicker} <span className="kicker-line"></span> {heroContent.location}</div>
          <h1>{heroContent.headline_first}<br />{heroContent.headline_second} <em>{heroContent.headline_emphasis}</em></h1>
          <p className="hero-intro">{heroContent.intro}</p>
          <div className="hero-actions"><a className="button button-dark" href={heroContent.primary_url} target={heroContent.primary_url.startsWith('https://') ? '_blank' : undefined} rel={heroContent.primary_url.startsWith('https://') ? 'noreferrer' : undefined}>{heroContent.primary_label} <Arrow /></a><a className="quiet-link" href={heroContent.secondary_url} target={heroContent.secondary_url.startsWith('https://') ? '_blank' : undefined} rel={heroContent.secondary_url.startsWith('https://') ? 'noreferrer' : undefined}>{heroContent.secondary_label} <span>↗</span></a></div>
          <div className="hero-footnote"><span className="footnote-icon">✳</span><span><b>{heroContent.footnote_title}</b><small>{heroContent.footnote_text}</small></span></div>
        </div>
        <div className="hero-art">
          <div className="hero-photo"><img src={heroContent.hero_image_url} alt="Illustrative dental-care photo" /></div>
          <div className="hero-photo-tint"></div>
          <div className="scene-orbit"><ToothScene /></div>
          <div className="floating-note"><span>{heroContent.floating_label}</span><b>{heroContent.floating_first}<br /><i>{heroContent.floating_second}</i></b><a href={heroContent.floating_link_url}>{heroContent.floating_link_label} <Arrow /></a></div>
          {heroImageIsIllustrative && <span className="hero-photo-note">ILLUSTRATIVE IMAGE</span>}
          <span className="art-index">01 / CARE WITH A HUMAN TOUCH</span>
        </div>
        <div className="hero-side-note">{heroContent.side_note_first} <span>·</span> {heroContent.side_note_second}</div>
      </section>

      <section className="intro-band" data-reveal><span>THE REGAL APPROACH</span><p>You are a person before you are a patient. So we start by getting to know <em>you.</em></p><span className="intro-asterisk">✳</span></section>

      <section className="services-section" id="care">
        <div className="services-intro"><div><div className="section-label"><span>02 / THE CARE MENU</span><span>MADE AROUND YOUR NEEDS</span></div><h2>One smile.<br /><em>Many ways to care.</em></h2></div><div className="services-side"><span className="side-star">✳</span><p>Not sure what you need? Start with a check-up and a conversation. We’ll help you understand your options, without rushing the decision.</p><a href="#approach">HOW A VISIT WORKS <span>↓</span></a></div></div>
        <div className="services-showcase">
        <div className="service-list">{!visibleServices.length && <p className="service-empty">Please contact the clinic to ask about current treatment options.</p>}{visibleServices.map((item, index) => <a href={`/services/${item.slug}`} className={`service-item tone-${item.tone}${index === 0 ? ' is-active' : ''}`} key={item.slug} data-reveal data-service-index={index}>
          <div className="service-number"><span>{item.no}</span><i>{item.symbol}</i></div>
          <div className="service-main"><div className="service-code">{item.code}</div><h3>{item.title}</h3><p>{item.desc}</p><div className="service-tags">{item.tags.map(tag => <span key={tag}>{tag}</span>)}</div></div>
          <span className="service-arrow" aria-hidden="true"><Arrow /></span>
        </a>)}</div>
        {visibleServices.length > 0 && <aside className="service-preview" aria-label="Featured treatment image and details">
          <div className="service-preview-window">{!visibleServices.length && <p className="service-empty-preview">Treatment details will appear here.</p>}{visibleServices.map((item, index) => <a href={`/services/${item.slug}`} className={`service-preview-slide${index === 0 ? ' is-active' : ''}`} key={item.slug} data-service-slide={index} aria-hidden={index !== 0}>
            <img src={item.image} alt={item.alt} loading={index < 2 ? 'eager' : 'lazy'} />
            {item.image.includes('images.unsplash.com') && <span className="service-image-note">ILLUSTRATIVE IMAGE</span>}
            <div className="service-preview-shade"></div>
            <span className="service-preview-code">{item.no} / {serviceTotal} <i>{item.code}</i></span>
            <div className="service-preview-copy"><span>REGAL DENTAL CARE</span><h3>{item.title}</h3><p>{item.desc}</p><div>{item.tags.map(tag => <b key={tag}>{tag}</b>)}</div></div>
          </a>)}</div>
          <div className="service-preview-progress"><span>CARE MENU</span><div><i></i></div><b className="service-preview-count">{visibleServices.length ? `01 / ${serviceTotal}` : '00 / 00'}</b></div>
        </aside>}
        </div>
        <div className="service-disclaimer"><span>✳</span><p>Your dentist will recommend care based on an individual assessment. Treatment options, suitability, and results vary from person to person.</p></div>
      </section>

      <section className="story-section" id="approach">
        <div className="story-photo"><img src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1500&q=88" alt="Thoughtfully designed dental clinic" loading="lazy" /></div>
        <div className="story-content"><div className="section-label"><span>03 / A BETTER KIND OF VISIT</span></div><h2>Less wondering.<br /><em>More understanding.</em></h2><p>We want you to leave feeling clear about your care. That means room for questions, straightforward explanations, and decisions you can make with confidence.</p><div className="care-points"><div><i>01</i><span><b>Talk it through</b><small>Start with what matters to you.</small></span></div><div><i>02</i><span><b>See the full picture</b><small>Understand what we find and why.</small></span></div><div><i>03</i><span><b>Choose your next step</b><small>Agree on a plan at your own pace.</small></span></div></div><a className="button button-light" href="#contact-form">Ask us a question <Arrow /></a></div>
      </section>

      <section className="comfort-section" data-reveal><div className="comfort-mark">R<span>✳</span></div><div className="section-label"><span>04 / A NOTE FOR NERVOUS SMILES</span></div><h2>It’s okay to feel<br />a little <em>unsure.</em></h2><p>Dental visits can bring up a lot. Tell us what would make the experience feel easier. We can explain each step and give you space to ask for a pause.</p><a href="#contact-form">Tell us what you need <Arrow /></a></section>

      {clinicProfile.published && (clinicProfile.mission || clinicProfile.vision || clinicProfile.testimonials.length > 0 || clinicProfile.gallery_images.length > 0) && <section className="comfort-section clinic-about-section" data-reveal>
        <div className="section-label"><span>ABOUT THE CLINIC</span><span>{clinicProfile.establishment_year ? `EST. ${clinicProfile.establishment_year}` : 'REGAL DENTAL CLINIC'}</span></div>
        {clinicProfile.usp && <h2 className="clinic-about-usp">{clinicProfile.usp}</h2>}
        <div className="clinic-about-grid">
          {clinicProfile.mission && <article><b>OUR MISSION</b><p>{clinicProfile.mission}</p></article>}
          {clinicProfile.vision && <article><b>OUR VISION</b><p>{clinicProfile.vision}</p></article>}
          {clinicProfile.official_email && <article><b>OFFICIAL EMAIL</b><p><a href={`mailto:${clinicProfile.official_email}`}>{clinicProfile.official_email}</a></p></article>}
        </div>
        {clinicProfile.testimonials.length > 0 && <div style={{ marginTop: '28px' }}><div className="section-label"><span>PATIENT TESTIMONIALS</span></div>{clinicProfile.testimonials.slice(0,4).map((item,index)=><blockquote key={`${item}-${index}`} style={{ borderLeft: '2px solid #d5b775', paddingLeft: '16px', margin: '12px 0', color: '#cbd5c9', fontSize: '12px' }}>{item}</blockquote>)}</div>}
        {clinicProfile.gallery_images.length > 0 && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: '12px', marginTop: '28px' }}>{clinicProfile.gallery_images.slice(0,8).map((url,index)=><img key={`${url}-${index}`} src={url} alt={`Regal Dental Clinic gallery image ${index+1}`} loading="lazy" style={{ width:'100%', height:'220px', objectFit:'cover', border:'1px solid #31564a' }}/>)}</div>}
        {clinicProfile.tiktok_url && <a href={clinicProfile.tiktok_url} target="_blank" rel="noreferrer" style={{ marginTop:'24px', display:'inline-block', borderBottom:'1px solid #d5b775' }}>FOLLOW ON TIKTOK ↗</a>}
      </section>}

      <section className="faq-section" id="faq"><div className="faq-heading"><div className="section-label"><span>05 / A FEW HELPFUL ANSWERS</span></div><h2>Good to <em>know.</em></h2><p>Anything else? Send us a message and we’ll point you in the right direction.</p><a href="#contact-form">Ask the clinic <Arrow /></a></div><div className="faq-list">{faqs.map(([question, answer], index) => <details key={question} open={index === 0}><summary><span>{question}</span><i>+</i></summary><p>{answer}</p></details>)}</div></section>

      <section className="contact-section" id="contact">
        <div className="contact-top"><span>06 / YOUR NEXT STEP</span><span>PWD, RAWALPINDI · PAKISTAN</span></div>
        <div className="contact-main">
          <h2>Make room<br />for a <em>new smile.</em></h2>
          <div className="contact-action">
            <p>Questions, a check-up, or ready to talk through a smile makeover? Book an appointment or send us a message below.</p>
            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'center', margin: '16px 0' }}>
              <a className="button button-light" href="/appointment">Book Appointment <Arrow /></a>
              <a className="button button-dark" href="https://wa.me/923459477068" target="_blank" rel="noreferrer" style={{ background: '#185142', color: '#f2f0e6', borderColor: '#315148', padding: '14px 17px', fontSize: '9px', fontWeight: 700, letterSpacing: '.7px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>WhatsApp Regal <Arrow /></a>
            </div>
            <small style={{ display: 'block', marginTop: '18px', fontSize: '15px', lineHeight: '1.7', color: '#f3efe4', fontWeight: 500, borderLeft: '2px solid #d5b775', paddingLeft: '12px' }}>
              <strong style={{ color: '#d5b775', display: 'block', fontSize: '11px', letterSpacing: '1.2px', textTransform: 'uppercase', marginBottom: '4px' }}>Clinic Timings</strong>
              <span style={{ whiteSpace: 'nowrap' }}>Mon – Sat: 3:00 PM – 9:00 PM</span><br />
              Morning &amp; Sunday: On Call
            </small>
          </div>
          <ContactForm />
        </div>
        <div className="contact-bottom"><div><span>FIND THE CLINIC</span><p>Main PWD Road, Block C<br />Police Foundation, Islamabad<br /><a href="https://www.google.com/maps/place/Regal+Dental+Clinic+by+(Dental+Solutions),+Regal+Dental+Clinic,+Main+PWD+Rd,+Block+C+Police+Foundation,+Islamabad/data=!4m2!3m1!1s0x38dfecf940f7f7d7:0x16aa6230cf0ae84a!18m1!1e1?utm_source=mstt_1&entry=gps&coh=192189&g_ep=CAESBzI2LjQ2LjEYACCenQoqkQEsMTAwODI2NDc1LDEwMDg0MDA0NSw5NDIwNzM5NCw5NDIwNzUwNiw5NDIwODUwNiw5NDIxODY1Myw5NDIyOTgzOSwxMDA4NDgwOTYsMTAwODI1MDI1LDEwMDgyNzk3NSwxMDA4MzgzNTksMTIxODE2NDYxLDEwMDg0NTkzNCwxMDA4NDc0NDEsMTAwODQ3ODYzQgJQSw%3D%3D&skid=6b84d496-d071-47c7-ae36-e174a0b3fad2" target="_blank" rel="noreferrer" style={{ color: '#d5b775' }}>Google Maps ↗</a></p></div><div><span>CALL OR WHATSAPP</span><p><a href="tel:+923459477068">0345 9477068</a><br /><a href="https://wa.me/923459477068" target="_blank" rel="noreferrer">WhatsApp ↗</a></p></div><div><span>FOLLOW ALONG</span><p><a href="https://instagram.com/regaldentalclinicpwd" target="_blank" rel="noreferrer">@regaldentalclinicpwd ↗</a><br /><a href="https://www.facebook.com/RegalDentalClinic/?ref=PROFILE_EDIT_xav_ig_profile_page_web" target="_blank" rel="noreferrer">Facebook ↗</a></p></div><div><span>CLINIC TIMINGS</span><p>Mon – Sat: 3:00 PM – 9:00 PM<br />Morning &amp; Sunday: On Call</p></div></div><span className="contact-flower" aria-hidden="true">✳</span></section>
    </main>

    <footer className="site-footer"><BrandLogo href="#top" ariaLabel="Regal Dental Clinic home" branding={branding} nativeAnchor /><span className="footer-line">Thoughtful care. Brighter days.</span><span className="footer-copy">© {new Date().getFullYear()} REGAL DENTAL CLINIC · PWD, RAWALPINDI</span><a href="/before-after">BEFORE & AFTER</a><a href="/gallery">CLINIC GALLERY</a><a href="/blogs">DENTAL BLOGS</a><a href="/privacy-policy">PRIVACY POLICY</a><a href="/treatment-videos">TREATMENT VIDEOS</a><a className="back-top" href="#top">BACK TO TOP ↑</a></footer>
  </>;
}
