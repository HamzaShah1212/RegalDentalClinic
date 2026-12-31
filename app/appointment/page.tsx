'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MenuButton } from '@/components/Motion';

function Arrow() { return <span aria-hidden="true">↗</span>; }

export default function AppointmentPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    treatment: '',
    date: '',
    time: 'Morning (10 AM - 1 PM)',
    notes: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to book appointment');
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="gallery-page appointment-page" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="site-header is-scene-nav" style={{ position: 'relative' }}>
        <a className="brand" href="/" aria-label="Home"><span className="brand-symbol"><svg viewBox="0 0 40 40" fill="none"><path d="M20 34C17 28 8 23 8 15.5 8 10.8 11.1 8 15.3 8c2.4 0 4 1.1 4.7 3 1-2 2.8-3 5-3 4.1 0 7 2.9 7 7.2 0 6.8-8.8 13.4-12 18.8Z" stroke="currentColor" strokeWidth="1.65"/><path d="M13 19c3 2 6 2.5 9 .5 2-1.4 3.4-2.1 5.2-1.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg></span><span className="brand-copy"><b>REGAL</b><small>DENTAL CLINIC</small></span></a>
        <nav className="nav-links" id="primary-navigation" aria-label="Main navigation"><Link href="/#care">Treatments</Link><Link href="/dentist">Our dentist</Link><Link href="/before-after">Before & After</Link><Link href="/treatment-videos">Treatment videos</Link><Link href="/#approach">About</Link><Link href="/#faq">FAQs</Link><Link href="/#contact">Contact</Link></nav>
        <a className="nav-cta" href="https://wa.me/923459477068" target="_blank" rel="noreferrer">WHATSAPP <Arrow /></a>
        <button className="menu-button" aria-label="Open navigation menu" aria-controls="primary-navigation" aria-expanded="false"><i></i><i></i></button><MenuButton />
      </header>

      <main className="appointment-main" style={{ flex: 1, padding: '60px 7.15% 100px', maxWidth: '760px', margin: '0 auto', width: '100%' }}>
        <div className="admin-kicker">01 / APPOINTMENT BOOKING</div>
        <h1 style={{ font: '500 clamp(40px, 6vw, 60px)/1.02 var(--display)', letterSpacing: '-0.07em', margin: '18px 0 12px', color: '#f5f1e6' }}>Schedule your <em>visit.</em></h1>
        <p style={{ fontSize: '11px', lineHeight: '1.7', color: '#b8c5ba', marginBottom: '32px' }}>Request your visit at Regal Dental Clinic in PWD, Rawalpindi. We will confirm your slot via WhatsApp or phone.</p>

        {submitted ? (
          <div style={{ background: '#103229', border: '1px solid #34594b', padding: '36px', textAlign: 'center' }}>
            <span style={{ fontSize: '26px', color: '#d2b271', display: 'block', marginBottom: '14px' }}>✳</span>
            <h2 style={{ font: '500 26px var(--display)', color: '#f5f1e6', margin: '0 0 10px' }}>Appointment Request Received</h2>
            <p style={{ fontSize: '11px', color: '#c1cdc1', lineHeight: '1.7', margin: '0 auto 20px' }}>Thank you, <b>{formData.fullName}</b>. Request for <b>{formData.treatment}</b> on <b>{formData.date}</b> received. We will contact you at <b>{formData.phone}</b> shortly.</p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button onClick={() => setSubmitted(false)} style={{ background: 'transparent', border: '1px solid #c2a365', color: '#f4f0e6', padding: '10px 18px', fontSize: '8px', fontWeight: 700, cursor: 'pointer' }}>Book Another</button>
              <Link href="/" className="admin-submit" style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>Home <Arrow /></Link>
            </div>
          </div>
        ) : (
          <form className="appointment-form" onSubmit={handleSubmit} style={{ background: '#103229', border: '1px solid #34594b', padding: '32px', display: 'grid', gap: '16px' }}>
            {error && <div style={{ background: '#3a1e1e', border: '1px solid #723a3a', color: '#f5cbcb', padding: '10px', fontSize: '9px' }}>{error}</div>}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <label style={{ display: 'grid', gap: '6px', color: '#d3c38e', fontSize: '7px', letterSpacing: '1px', fontWeight: 700 }}>
                FULL NAME *
                <input autoComplete="name" type="text" required minLength={2} maxLength={120} value={formData.fullName} onChange={e => setFormData({ ...formData, fullName: e.target.value })} placeholder="e.g. Ali Ahmed" style={{ width: '100%', background: '#081f1a', border: '1px solid #426453', color: '#f4f0e6', padding: '11px', fontSize: '11px', outline: 'none' }} />
              </label>
              <label style={{ display: 'grid', gap: '6px', color: '#d3c38e', fontSize: '7px', letterSpacing: '1px', fontWeight: 700 }}>
                PHONE / WHATSAPP *
                <input autoComplete="tel" type="tel" required pattern="(?:\+?92|0)?3[0-9\s-]{8,13}" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} placeholder="e.g. 0345 9477068" style={{ width: '100%', background: '#081f1a', border: '1px solid #426453', color: '#f4f0e6', padding: '11px', fontSize: '11px', outline: 'none' }} />
              </label>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <label style={{ display: 'grid', gap: '6px', color: '#d3c38e', fontSize: '7px', letterSpacing: '1px', fontWeight: 700 }}>
                TREATMENT / CARE TOPIC *
                <select required value={formData.treatment} onChange={e => setFormData({ ...formData, treatment: e.target.value })} style={{ width: '100%', background: '#081f1a', border: '1px solid #426453', color: '#f4f0e6', padding: '11px', fontSize: '11px', outline: 'none' }}>
                  <option value="">Select a Treatment</option>
                  <option value="Smile transformation">Smile transformation</option>
                  <option value="Tooth-coloured fillings">Tooth-coloured fillings</option>
                  <option value="Check-ups & cleaning">Check-ups & cleaning</option>
                  <option value="Root canal treatment">Root canal treatment</option>
                  <option value="Dental crowns">Dental crowns</option>
                  <option value="Dental implants">Dental implants</option>
                  <option value="General check-up">General check-up / Consultation</option>
                </select>
              </label>
              <label style={{ display: 'grid', gap: '6px', color: '#d3c38e', fontSize: '7px', letterSpacing: '1px', fontWeight: 700 }}>
                PREFERRED DATE *
                <input type="date" required min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)} value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} style={{ width: '100%', background: '#081f1a', border: '1px solid #426453', color: '#f4f0e6', padding: '11px', fontSize: '11px', outline: 'none' }} />
              </label>
            </div>
            <label style={{ display: 'grid', gap: '6px', color: '#d3c38e', fontSize: '7px', letterSpacing: '1px', fontWeight: 700 }}>
              PREFERRED TIME SLOT *
              <select value={formData.time} onChange={e => setFormData({ ...formData, time: e.target.value })} style={{ width: '100%', background: '#081f1a', border: '1px solid #426453', color: '#f4f0e6', padding: '11px', fontSize: '11px', outline: 'none' }}>
                <option value="Morning (10 AM - 1 PM)">Morning (10:00 AM - 1:00 PM)</option>
                <option value="Afternoon (2 PM - 5 PM)">Afternoon (2:00 PM - 5:00 PM)</option>
                <option value="Evening (5 PM - 9 PM)">Evening (5:00 PM - 9:00 PM)</option>
              </select>
            </label>
            <label style={{ display: 'grid', gap: '6px', color: '#d3c38e', fontSize: '7px', letterSpacing: '1px', fontWeight: 700 }}>
              ADDITIONAL NOTES (OPTIONAL)
              <textarea rows={3} value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })} placeholder="Mention any specific concerns or if you feel nervous..." style={{ width: '100%', background: '#081f1a', border: '1px solid #426453', color: '#f4f0e6', padding: '11px', fontSize: '11px', outline: 'none', resize: 'vertical' }} />
            </label>
            <button type="submit" disabled={loading} className="admin-submit" style={{ marginTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              {loading ? 'Submitting...' : <>Request Appointment <Arrow /></>}
            </button>
          </form>
        )}
      </main>

      <footer className="site-footer" style={{ borderTop: '1px solid #2b4b40', padding: '25px 7.15%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '8px', color: '#9eb0a2' }}>
        <a className="brand" href="/"><span className="brand-symbol"><svg viewBox="0 0 40 40" fill="none"><path d="M20 34C17 28 8 23 8 15.5 8 10.8 11.1 8 15.3 8c2.4 0 4 1.1 4.7 3 1-2 2.8-3 5-3 4.1 0 7 2.9 7 7.2 0 6.8-8.8 13.4-12 18.8Z" stroke="currentColor" strokeWidth="1.65"/><path d="M13 19c3 2 6 2.5 9 .5 2-1.4 3.4-2.1 5.2-1.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg></span><span className="brand-copy"><b>REGAL</b><small>DENTAL CLINIC</small></span></a>
        <span>© {new Date().getFullYear()} REGAL DENTAL CLINIC</span>
        <Link href="/">HOME</Link>
      </footer>
    </div>
  );
}
