'use client';

import { useState } from 'react';

function Arrow() { return <span aria-hidden="true">↗</span>; }

export default function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ name: '', phone: '', message: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send message');
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="contact-form" className="contact-form-panel" style={{ background: '#0d3029', border: '1px solid #315148', padding: '36px', marginTop: '30px', scrollMarginTop: '100px' }}>
      {submitted ? (
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <span style={{ fontSize: '24px', color: '#d2b271', display: 'block', marginBottom: '10px' }}>✳</span>
          <h3 style={{ font: '500 22px var(--display)', color: '#f5f1e6', margin: '0 0 8px' }}>Message Sent Successfully</h3>
          <p style={{ fontSize: '10px', color: '#bdc9bf', margin: '0' }}>Thank you, {formData.name}. We have received your message and will respond shortly.</p>
          <button
            onClick={() => { setSubmitted(false); setFormData({ name: '', phone: '', message: '' }); }}
            style={{ marginTop: '16px', background: 'transparent', border: '1px solid #c2a365', color: '#f4f0e6', padding: '10px 16px', fontSize: '7px', fontWeight: 700, cursor: 'pointer' }}
          >
            Send Another Message
          </button>
        </div>
      ) : (
        <form className="contact-form" onSubmit={handleSubmit} style={{ display: 'grid', gap: '16px' }}>
          <div className="section-label" style={{ marginBottom: '4px' }}><span>SEND US A MESSAGE</span></div>
          <h3 style={{ font: '500 24px var(--display)', color: '#f5f1e6', margin: '0 0 10px' }}>Have a question before your visit?</h3>
          {error && <div style={{ background: '#3a1e1e', border: '1px solid #723a3a', color: '#f5cbcb', padding: '10px', fontSize: '9px' }}>{error}</div>}
          <div className="contact-form-fields" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <label style={{ display: 'grid', gap: '6px', color: '#d3c38e', fontSize: '7px', letterSpacing: '1px', fontWeight: 700 }}>
              YOUR NAME *
              <input
                type="text"
                required
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Ayesha Khan"
                style={{ width: '100%', background: '#081f1a', border: '1px solid #426453', color: '#f4f0e6', padding: '11px', fontSize: '11px', outline: 'none' }}
              />
            </label>
            <label style={{ display: 'grid', gap: '6px', color: '#d3c38e', fontSize: '7px', letterSpacing: '1px', fontWeight: 700 }}>
              PHONE / WHATSAPP *
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                placeholder="e.g. 0345 9477068"
                style={{ width: '100%', background: '#081f1a', border: '1px solid #426453', color: '#f4f0e6', padding: '11px', fontSize: '11px', outline: 'none' }}
              />
            </label>
          </div>
          <label style={{ display: 'grid', gap: '6px', color: '#d3c38e', fontSize: '7px', letterSpacing: '1px', fontWeight: 700 }}>
            YOUR MESSAGE *
            <textarea
              required
              rows={3}
              value={formData.message}
              onChange={e => setFormData({ ...formData, message: e.target.value })}
              placeholder="Ask about treatments, check-up availability, or general care..."
              style={{ width: '100%', background: '#081f1a', border: '1px solid #426453', color: '#f4f0e6', padding: '11px', fontSize: '11px', outline: 'none', resize: 'vertical' }}
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            style={{ border: '0', background: '#d0ad68', color: '#102d25', padding: '14px 16px', fontSize: '8px', fontWeight: 700, letterSpacing: '.7px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'background .2s' }}
          >
            {loading ? 'Sending...' : <>Send Message <Arrow /></>}
          </button>
        </form>
      )}
    </div>
  );
}
