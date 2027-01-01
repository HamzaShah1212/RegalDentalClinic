import Link from 'next/link';
import { MenuButton } from '@/components/Motion';
import BrandLogo from '@/components/BrandLogo';
import { getSiteBranding } from '@/lib/site-branding';
import { getClinicProfile } from '@/lib/clinic-profile';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Dental Blogs & Education', description: 'Read dental health articles and educational links from Regal Dental Clinic in PWD, Rawalpindi.', alternates: { canonical: '/blogs' } };

function parseArticle(value: string) {
  const separator = value.includes(' — ') ? ' — ' : value.includes('|') ? '|' : null;
  if (separator) {
    const [title, url, ...rest] = value.split(separator);
    return { title: title.trim(), url: (url || rest.join(separator)).trim() };
  }
  try { const url = new URL(value); return { title: url.hostname.replace(/^www\./, ''), url: value }; } catch { return { title: value, url: '' }; }
}

export default async function BlogsPage() {
  const branding = await getSiteBranding();
  let articles: string[] = [];
  try { articles = (await getClinicProfile()).clinic_blogs; } catch { /* Keep the page available if database access fails. */ }

  return <main className="gallery-page">
    <header className="site-header gallery-header"><BrandLogo href="/" ariaLabel="Regal Dental Clinic home" branding={branding} /><nav className="nav-links" id="primary-navigation" aria-label="Main navigation"><Link href="/#care">Treatments</Link><Link href="/dentist">Our dentist</Link><Link href="/gallery">Gallery</Link><Link href="/blogs" aria-current="page">Dental blogs</Link><Link href="/privacy-policy">Privacy</Link><Link href="/#contact">Contact</Link></nav><Link className="nav-cta" href="/appointment">BOOK NOW <span>↗</span></Link><button className="menu-button" aria-label="Open navigation menu" aria-controls="primary-navigation" aria-expanded="false"><i></i><i></i></button><MenuButton /></header>
    <section className="gallery-hero"><span className="gallery-kicker">REGAL DENTAL CLINIC · PATIENT EDUCATION</span><h1>Dental knowledge.<br /><em>Made easier to understand.</em></h1><p>Explore articles and educational resources selected by the clinic team for informed conversations about oral health.</p><span className="gallery-hero-mark" aria-hidden="true">Aa</span></section>
    <section className="gallery-cases" aria-label="Dental articles">{articles.length ? <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))', gap:'18px' }}>{articles.map((value,index)=>{const article=parseArticle(value);return <article key={`${value}-${index}`} style={{ minHeight:'210px', padding:'26px', background:'#102f28', border:'1px solid #31564a', display:'flex', flexDirection:'column', justifyContent:'space-between' }}><div><span style={{ fontSize:'7px', letterSpacing:'1.2px', color:'#d5b775' }}>{String(index+1).padStart(2,'0')} / DENTAL EDUCATION</span><h2 style={{ font:'600 24px/1.15 var(--display)', letterSpacing:'-1px', margin:'18px 0 10px', color:'#f3f0e6' }}>{article.title}</h2></div>{article.url ? <a href={/^https?:\/\//i.test(article.url)?article.url:'/'} target={/^https?:\/\//i.test(article.url)?'_blank':undefined} rel="noreferrer" style={{ color:'#d9bd7b', fontSize:'9px', fontWeight:700, borderBottom:'1px solid #d5b775', width:'fit-content', paddingBottom:'5px' }}>READ ARTICLE ↗</a> : <span style={{ color:'#aebdac', fontSize:'8px' }}>Clinic resource</span>}</article>})}</div> : <div className="gallery-empty"><span>DENTAL BLOGS · MANAGED BY REGAL</span><h2>New articles are on the way.</h2><p>The clinic team will add dental health articles here. For personal advice, please arrange an assessment with your dentist.</p><Link href="/appointment">Ask the clinic ↗</Link></div>}</section>
    <footer className="site-footer gallery-footer"><BrandLogo href="/" ariaLabel="Regal Dental Clinic home" branding={branding} /><span>Thoughtful care. Brighter days.</span><Link href="/gallery">CLINIC GALLERY</Link><Link href="/privacy-policy">PRIVACY POLICY</Link><Link href="/">BACK TO HOME ↑</Link></footer>
  </main>;
}
