import Link from 'next/link';
import { MenuButton } from '@/components/Motion';
import BrandLogo from '@/components/BrandLogo';
import { getSiteBranding } from '@/lib/site-branding';
import { getClinicProfile } from '@/lib/clinic-profile';
import { getPublishedClinicGallery } from '@/lib/clinic-gallery';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Clinic Gallery', description: 'View the clinic interior, exterior, team and equipment at Regal Dental Clinic in PWD, Rawalpindi.', alternates: { canonical: '/gallery' } };

export default async function GalleryPage() {
  const branding = await getSiteBranding();
  let profile = null;
  try { profile = await getClinicProfile(); } catch { /* The gallery remains available if the database is temporarily unavailable. */ }
  let managedPhotos: Awaited<ReturnType<typeof getPublishedClinicGallery>> = [];
  try { managedPhotos = await getPublishedClinicGallery(); } catch { /* Fall back to clinic profile photos before migration 011 is installed. */ }
  const photos = managedPhotos.length ? managedPhotos.map(item => ({ url: item.image_url, label: item.title || item.category })) : profile ? [
    { url: profile.interior_photo_url, label: 'Clinic interior' },
    { url: profile.exterior_photo_url, label: 'Clinic exterior' },
    { url: profile.team_photo_url, label: 'Our team' },
    { url: profile.equipment_photo_url, label: 'Equipment & technology' },
    { url: profile.sterilization_photo_url, label: 'Sterilization area' },
    ...profile.gallery_images.map((url, index) => ({ url, label: `Clinic gallery ${index + 1}` })),
  ].filter((item): item is { url: string; label: string } => Boolean(item.url)) : [];

  return <main className="gallery-page">
    <header className="site-header gallery-header"><BrandLogo href="/" ariaLabel="Regal Dental Clinic home" branding={branding} /><nav className="nav-links" id="primary-navigation" aria-label="Main navigation"><Link href="/#care">Treatments</Link><Link href="/dentist">Our dentist</Link><Link href="/team">Our team</Link><Link href="/before-after">Before &amp; After</Link><Link href="/treatment-videos">Treatment videos</Link><Link href="/gallery" aria-current="page">Gallery</Link><Link href="/blogs">Dental blogs</Link><Link href="/privacy-policy">Privacy</Link><Link href="/about">About</Link><Link href="/#faq">FAQs</Link><Link href="/#contact">Contact</Link></nav><Link className="nav-cta" href="/appointment">BOOK NOW <span>↗</span></Link><button className="menu-button" aria-label="Open navigation menu" aria-controls="primary-navigation" aria-expanded="false"><i></i><i></i></button><MenuButton /></header>
    <section className="gallery-hero"><span className="gallery-kicker">REGAL DENTAL CLINIC · PWD, RAWALPINDI</span><h1>Inside the clinic.<br /><em>A closer look.</em></h1><p>Explore our clinic spaces, team, technology and commitment to a comfortable, hygienic patient experience.</p><span className="gallery-hero-mark" aria-hidden="true">✳</span></section>
    <section className="gallery-cases" aria-label="Clinic gallery">{photos.length ? <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))', gap:'18px' }}>{photos.map((photo,index)=><figure key={`${photo.url}-${index}`} style={{ margin:0, background:'#102f28', border:'1px solid #31564a', overflow:'hidden' }}><img src={photo.url} alt={photo.label} loading={index<2?'eager':'lazy'} style={{ width:'100%', height:'300px', objectFit:'cover', display:'block' }} /><figcaption style={{ padding:'13px 15px', fontSize:'8px', letterSpacing:'1px', color:'#d5b775', textTransform:'uppercase' }}>{photo.label}</figcaption></figure>)}</div> : <div className="gallery-empty"><span>CLINIC GALLERY · MANAGED BY REGAL</span><h2>Photos are being updated.</h2><p>Clinic photos will appear here soon. Please contact the clinic if you would like to arrange a visit.</p><Link href="/appointment">Book a visit ↗</Link></div>}</section>
    <footer className="site-footer gallery-footer"><BrandLogo href="/" ariaLabel="Regal Dental Clinic home" branding={branding} /><span>Thoughtful care. Brighter days.</span><Link href="/blogs">DENTAL BLOGS</Link><Link href="/privacy-policy">PRIVACY POLICY</Link><Link href="/">BACK TO HOME ↑</Link></footer>
  </main>;
}
