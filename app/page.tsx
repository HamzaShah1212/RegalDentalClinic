import ToothScene from '@/components/ToothScene';
import { MenuButton, Motion } from '@/components/Motion';
import { getHeroContent } from '@/lib/home-content';
import { DEFAULT_HERO_CONTENT } from '@/lib/home-content-types';
import { getPublishedServices, type ServiceRecord } from '@/lib/services';
import { getDentistProfile, getDentistVideoEmbedUrl, type DentistProfile } from '@/lib/dentist-profile';
import ContactForm from '@/components/ContactForm';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Regal Dental Clinic | Dentist in PWD, Rawalpindi',
  description: 'Personalised family and cosmetic dental care in PWD, Rawalpindi. Explore check-ups, fillings, root canal treatment, crowns, bridges, and implants.',
  alternates: { canonical: '/' },
};

export const dynamic = 'force-dynamic';

const faqs = [
  ['What can I expect at my first appointment?', 'Your visit starts with a conversation about your concerns and goals. Your dentist can assess your oral health, explain what they find in clear language, and discuss possible next steps with you.'],
  ['I feel nervous about dental treatment. What should I do?', 'Let the clinic know when you get in touch. You can share what makes you nervous, ask questions, and take the conversation at a pace that feels manageable.'],
  ['How do I book a visit?', 'Send a message to @regaldentalclinicpwd on Instagram to ask about appointments and current clinic hours.'],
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
    address: { '@type': 'PostalAddress', addressLocality: 'PWD, Rawalpindi', addressRegion: 'Punjab', addressCountry: 'PK' },
    areaServed: ['PWD Rawalpindi', 'Rawalpindi'],
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessData) }} />
    <Motion />
    <header className="site-header">
      <a className="brand" href="#top" aria-label="Regal Dental Clinic home"><span className="brand-symbol"><svg viewBox="0 0 40 40" fill="none"><path d="M20 34C17 28 8 23 8 15.5 8 10.8 11.1 8 15.3 8c2.4 0 4 1.1 4.7 3 1-2 2.8-3 5-3 4.1 0 7 2.9 7 7.2 0 6.8-8.8 13.4-12 18.8Z" stroke="currentColor" strokeWidth="1.65"/><path d="M13 19c3 2 6 2.5 9 .5 2-1.4 3.4-2.1 5.2-1.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg></span><span className="brand-copy"><b>REGAL</b><small>DENTAL CLINIC</small></span></a>
      <nav className="nav-links" id="primary-navigation" aria-label="Main navigation"><a href="#care">Treatments</a>{dentistProfile && <a href="#dentist">Our dentist</a>}<a href="/before-after">Before & After</a><a href="/treatment-videos">Treatment videos</a><a href="#approach">About</a><a href="#faq">FAQs</a><a href="#contact">Contact</a></nav>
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
        <div className="story-content"><div className="section-label"><span>03 / A BETTER KIND OF VISIT</span></div><h2>Less wondering.<br /><em>More understanding.</em></h2><p>We want you to leave feeling clear about your care. That means room for questions, straightforward explanations, and decisions you can make with confidence.</p><div className="care-points"><div><i>01</i><span><b>Talk it through</b><small>Start with what matters to you.</small></span></div><div><i>02</i><span><b>See the full picture</b><small>Understand what we find and why.</small></span></div><div><i>03</i><span><b>Choose your next step</b><small>Agree on a plan at your own pace.</small></span></div></div><a className="button button-light" href="https://instagram.com/regaldentalclinicpwd" target="_blank" rel="noreferrer">Ask us a question <Arrow /></a></div>
      </section>

      {dentistProfile && <section className="dentist-section" id="dentist">
        <div className="dentist-portrait"><img src={dentistProfile.photo_url} alt={dentistProfile.photo_alt} loading="lazy" /><span>REGAL DENTAL CLINIC · PWD, RAWALPINDI</span></div>
        <div className="dentist-content">
          <div className="section-label"><span>04 / MEET YOUR DENTIST</span><span>CARE STARTS WITH A CONVERSATION</span></div>
          <h2>{dentistProfile.full_name}</h2>
          <p className="dentist-qualifications">{dentistProfile.qualifications}</p>
          <div className="dentist-credentials"><div><span>PMDC REGISTRATION</span><b>{dentistProfile.pmdc_registration}</b></div><div><span>YEARS OF EXPERIENCE</span><b>{dentistProfile.years_experience}+</b></div></div>
          <p className="dentist-introduction">{dentistProfile.introduction}</p>
          <div className="dentist-specializations"><span>AREAS OF PRACTICE</span><div>{dentistProfile.specializations.map(specialty => <b key={specialty}>{specialty}</b>)}</div></div>
          {dentistProfile.intro_video_url && <div className="dentist-video"><span>MEET THE DENTIST · INTRODUCTION</span>{getDentistVideoEmbedUrl(dentistProfile.intro_video_url)
            ? <iframe src={getDentistVideoEmbedUrl(dentistProfile.intro_video_url)!} title={`Introduction from ${dentistProfile.full_name}`} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
            : <video controls playsInline preload="metadata"><source src={dentistProfile.intro_video_url} />Your browser does not support video playback.</video>}
          </div>}
        </div>
      </section>}

      <section className="comfort-section" data-reveal><div className="comfort-mark">R<span>✳</span></div><div className="section-label"><span>{dentistProfile ? '05' : '04'} / A NOTE FOR NERVOUS SMILES</span></div><h2>It’s okay to feel<br />a little <em>unsure.</em></h2><p>Dental visits can bring up a lot. Tell us what would make the experience feel easier. We can explain each step and give you space to ask for a pause.</p><a href="https://instagram.com/regaldentalclinicpwd" target="_blank" rel="noreferrer">Tell us what you need <Arrow /></a></section>

      <section className="faq-section" id="faq"><div className="faq-heading"><div className="section-label"><span>{dentistProfile ? '06' : '05'} / A FEW HELPFUL ANSWERS</span></div><h2>Good to <em>know.</em></h2><p>Anything else? Send us a message and we’ll point you in the right direction.</p><a href="https://instagram.com/regaldentalclinicpwd" target="_blank" rel="noreferrer">Ask the clinic <Arrow /></a></div><div className="faq-list">{faqs.map(([question, answer], index) => <details key={question} open={index === 0}><summary><span>{question}</span><i>+</i></summary><p>{answer}</p></details>)}</div></section>

      <section className="contact-section" id="contact">
        <div className="contact-top"><span>{dentistProfile ? '07' : '06'} / YOUR NEXT STEP</span><span>PWD, RAWALPINDI · PAKISTAN</span></div>
        <div className="contact-main">
          <h2>Make room<br />for a <em>new smile.</em></h2>
          <div className="contact-action">
            <p>Questions, a check-up, or ready to talk through a smile makeover? Book an appointment or send us a message below.</p>
            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'center', margin: '16px 0' }}>
              <a className="button button-light" href="/appointment">Book Appointment <Arrow /></a>
              <a className="button button-dark" href="https://wa.me/923459477068" target="_blank" rel="noreferrer" style={{ background: '#185142', color: '#f2f0e6', borderColor: '#315148', padding: '14px 17px', fontSize: '9px', fontWeight: 700, letterSpacing: '.7px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>WhatsApp Regal <Arrow /></a>
            </div>
            <small>Ask the clinic for current availability and opening hours.</small>
          </div>
          <ContactForm />
        </div>
        <div className="contact-bottom"><div><span>FIND THE CLINIC</span><p>PWD<br />Rawalpindi, Pakistan</p></div><div><span>CALL OR WHATSAPP</span><p><a href="tel:+923459477068">0345 9477068</a><br /><a href="https://wa.me/923459477068" target="_blank" rel="noreferrer">WhatsApp ↗</a></p></div><div><span>FOLLOW ALONG</span><p><a href="https://instagram.com/regaldentalclinicpwd" target="_blank" rel="noreferrer">@regaldentalclinicpwd ↗</a></p></div><div><span>VISIT DETAILS</span><p>Check current hours<br />before your visit.</p></div></div><span className="contact-flower" aria-hidden="true">✳</span></section>
    </main>

    <footer className="site-footer"><a className="brand" href="#top"><span className="brand-symbol"><svg viewBox="0 0 40 40" fill="none"><path d="M20 34C17 28 8 23 8 15.5 8 10.8 11.1 8 15.3 8c2.4 0 4 1.1 4.7 3 1-2 2.8-3 5-3 4.1 0 7 2.9 7 7.2 0 6.8-8.8 13.4-12 18.8Z" stroke="currentColor" strokeWidth="1.65"/><path d="M13 19c3 2 6 2.5 9 .5 2-1.4 3.4-2.1 5.2-1.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg></span><span className="brand-copy"><b>REGAL</b><small>DENTAL CLINIC</small></span></a><span className="footer-line">Thoughtful care. Brighter days.</span><span className="footer-copy">© {new Date().getFullYear()} REGAL DENTAL CLINIC · PWD, RAWALPINDI</span><a href="/before-after">BEFORE & AFTER</a><a href="/treatment-videos">TREATMENT VIDEOS</a><a className="back-top" href="#top">BACK TO TOP ↑</a></footer>
  </>;
}
