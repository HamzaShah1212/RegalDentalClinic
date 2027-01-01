import Link from 'next/link';
import { MenuButton } from '@/components/Motion';
import BrandLogo from '@/components/BrandLogo';
import { getSiteBranding } from '@/lib/site-branding';
import { getPublishedTeamMembers } from '@/lib/team';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Meet Our Dental Team',
  description: 'Meet the dental professionals and team at Regal Dental Clinic in PWD, Islamabad and Rawalpindi.',
  alternates: { canonical: '/team' },
};

export default async function TeamPage() {
  const branding = await getSiteBranding();
  let members: Awaited<ReturnType<typeof getPublishedTeamMembers>> = [];
  let unavailable = false;
  try {
    members = await getPublishedTeamMembers();
  } catch {
    unavailable = true;
  }

  return <main className="gallery-page team-page">
    <header className="site-header gallery-header">
      <BrandLogo href="/" ariaLabel="Regal Dental Clinic home" branding={branding} />
      <nav className="nav-links" id="primary-navigation" aria-label="Main navigation">
        <Link href="/#care">Treatments</Link><Link href="/dentist">Our dentist</Link><Link href="/team" aria-current="page">Our team</Link><Link href="/before-after">Before &amp; After</Link><Link href="/treatment-videos">Treatment videos</Link><Link href="/gallery">Gallery</Link><Link href="/blogs">Dental blogs</Link><Link href="/privacy-policy">Privacy</Link><Link href="/about">About</Link><Link href="/#faq">FAQs</Link><Link href="/#contact">Contact</Link>
      </nav>
      <Link className="nav-cta" href="/appointment">BOOK NOW <span>↗</span></Link>
      <button className="menu-button" aria-label="Open navigation menu" aria-controls="primary-navigation" aria-expanded="false"><i></i><i></i></button><MenuButton />
    </header>
    <section className="gallery-hero team-hero">
      <span className="gallery-kicker">REGAL DENTAL CLINIC · PWD, RAWALPINDI</span>
      <h1>People behind<br /><em>your care.</em></h1>
      <p>Meet the team committed to making your dental visits thoughtful, clear and comfortable.</p>
      <span className="gallery-hero-mark" aria-hidden="true">R</span>
    </section>
    <section className="team-list" aria-label="Dental team members">
      {members.length > 0 ? <div className="team-grid">{members.map(member => <article className="team-card" key={member.id}>
        <div className="team-card-photo">{member.photo_url ? <img src={member.photo_url} alt={member.photo_alt || member.full_name} loading="lazy" /> : <span aria-hidden="true">{member.full_name.split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase()}</span>}</div>
        <div className="team-card-content">
          {member.designation && <span className="team-card-role">{member.designation}</span>}
          <h2>{member.full_name}</h2>
          {member.qualifications && <p className="team-card-qualifications">{member.qualifications}</p>}
          {member.biography && <p className="team-card-bio">{member.biography}</p>}
        </div>
      </article>)}</div> : <div className="gallery-empty">
        <span>{unavailable ? 'TEAM PROFILES UNAVAILABLE' : 'MEET OUR TEAM · MANAGED BY REGAL'}</span>
        <h2>{unavailable ? 'Team profiles could not load.' : 'Our team profiles are being prepared.'}</h2>
        <p>{unavailable ? 'Please check back soon.' : 'The clinic team will add their profiles here soon.'}</p>
        <Link href="/appointment">Contact the clinic ↗</Link>
      </div>}
    </section>
    <footer className="site-footer gallery-footer">
      <BrandLogo href="/" ariaLabel="Regal Dental Clinic home" branding={branding} /><span>Thoughtful care. Brighter days.</span><Link href="/about">ABOUT THE CLINIC</Link><Link href="/gallery">CLINIC GALLERY</Link><Link href="/">BACK TO HOME ↑</Link>
    </footer>
  </main>;
}
