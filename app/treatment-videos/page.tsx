import Link from 'next/link';
import { MenuButton } from '@/components/Motion';
import { getPublishedTreatmentVideos } from '@/lib/treatment-videos';
import { getDentistVideoEmbedUrl } from '@/lib/dentist-profile';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Dental Treatment Videos in PWD, Rawalpindi',
  description: 'Watch dental treatment videos shared by Regal Dental Clinic in PWD, Rawalpindi.',
  alternates: { canonical: '/treatment-videos' },
};

export default async function TreatmentVideosPage() {
  let videos: Awaited<ReturnType<typeof getPublishedTreatmentVideos>> = [];
  let databaseUnavailable = false;
  try { videos = await getPublishedTreatmentVideos(); } catch { databaseUnavailable = true; }

  return <main className="gallery-page treatment-videos-page">
    <header className="site-header gallery-header">
      <Link className="brand" href="/" aria-label="Regal Dental Clinic home"><span className="brand-symbol"><svg viewBox="0 0 40 40" fill="none"><path d="M20 34C17 28 8 23 8 15.5 8 10.8 11.1 8 15.3 8c2.4 0 4 1.1 4.7 3 1-2 2.8-3 5-3 4.1 0 7 2.9 7 7.2 0 6.8-8.8 13.4-12 18.8Z" stroke="currentColor" strokeWidth="1.65"/><path d="M13 19c3 2 6 2.5 9 .5 2-1.4 3.4-2.1 5.2-1.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg></span><span className="brand-copy"><b>REGAL</b><small>DENTAL CLINIC</small></span></Link>
      <nav className="nav-links" id="primary-navigation" aria-label="Main navigation"><Link href="/#care">Treatments</Link><Link href="/dentist">Our dentist</Link><Link href="/before-after">Before & After</Link><Link href="/treatment-videos" aria-current="page">Treatment videos</Link><Link href="/#approach">Your visit</Link><Link href="/#faq">FAQs</Link><Link href="/#contact">Contact</Link></nav>
      <Link className="nav-cta" href="/appointment">BOOK NOW <span aria-hidden="true">↗</span></Link>
      <button className="menu-button" aria-label="Open navigation menu" aria-controls="primary-navigation" aria-expanded="false"><i></i><i></i></button><MenuButton />
    </header>
    <section className="gallery-hero treatment-video-hero">
      <span className="gallery-kicker">REGAL DENTAL CLINIC · PWD, RAWALPINDI</span>
      <h1>Treatment videos.<br /><em>See care in action.</em></h1>
      <p>Explore dental treatment videos shared by the clinic. Each video can help you learn what a visit or treatment may involve.</p>
      <span className="gallery-hero-mark" aria-hidden="true">▶</span>
    </section>
    <section className="treatment-video-list" aria-label="Dental treatment videos">
      {!videos.length ? <div className="gallery-empty"><span>{databaseUnavailable ? 'TREATMENT VIDEOS UNAVAILABLE' : 'TREATMENT VIDEOS · MANAGED BY REGAL'}</span><h2>{databaseUnavailable ? 'Videos could not load right now.' : 'New treatment videos are on the way.'}</h2><p>{databaseUnavailable ? 'Please check back soon.' : 'The clinic team will add treatment videos here. For questions about a treatment, contact the clinic directly.'}</p><Link href="/appointment">Contact the clinic ↗</Link></div> : <div className="treatment-video-grid">{videos.map(video => <article className="treatment-video-card" key={video.id}>{video.video_url && getDentistVideoEmbedUrl(video.video_url) ? <iframe src={getDentistVideoEmbedUrl(video.video_url)!} title={video.title} loading="lazy" style={{ display: 'block', width: '100%', aspectRatio: '9 / 16', border: 0, background: '#041510' }} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /> : video.video_url ? <video controls preload="metadata" playsInline aria-label={`${video.treatment}: ${video.title}`}><source src={video.video_url} />Your browser does not support video playback.</video> : <video controls preload="metadata" playsInline aria-label={`${video.treatment}: ${video.title}`}><source src={`/api/treatment-videos/${video.id}`} type={video.video_mime || 'video/mp4'} />Your browser does not support video playback.</video>}</article>)}</div>}
    </section>
    <section className="gallery-consent"><span>ABOUT THESE VIDEOS</span><p>Videos are shared by the clinic team with permission where a client is identifiable. Treatment suitability and results vary; ask your dentist what may be right for you.</p></section>
    <footer className="site-footer gallery-footer"><Link className="brand" href="/"><span className="brand-symbol"><svg viewBox="0 0 40 40" fill="none"><path d="M20 34C17 28 8 23 8 15.5 8 10.8 11.1 8 15.3 8c2.4 0 4 1.1 4.7 3 1-2 2.8-3 5-3 4.1 0 7 2.9 7 7.2 0 6.8-8.8 13.4-12 18.8Z" stroke="currentColor" strokeWidth="1.65"/></svg></span><span className="brand-copy"><b>REGAL</b><small>DENTAL CLINIC</small></span></Link><span>Thoughtful care. Brighter days.</span><Link href="/before-after">BEFORE & AFTER</Link><Link href="/">BACK TO HOME ↑</Link></footer>
  </main>;
}
