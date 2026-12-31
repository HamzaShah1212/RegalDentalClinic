'use client';

import Link from 'next/link';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import type { DentistProfile } from '@/lib/dentist-profile';

type DentistDraft = Omit<DentistProfile, 'years_experience' | 'specializations'> & { years_experience: string; specializations: string };
const emptyDraft: DentistDraft = {
  published: false, full_name: '', qualifications: '', pmdc_registration: '', years_experience: '',
  specializations: '', introduction: '', photo_url: '', photo_alt: '', intro_video_url: '',
};

export default function DentistProfileEditor() {
  const [draft, setDraft] = useState<DentistDraft>(emptyDraft);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    fetch('/api/admin/dentist', { cache: 'no-store' }).then(async response => {
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not load the dentist profile.');
      const profile = data.profile as DentistProfile;
      setDraft({ ...profile, years_experience: profile.years_experience ? String(profile.years_experience) : '', specializations: profile.specializations.join(', ') });
    }).catch(reason => setError(reason instanceof Error ? reason.message : 'Could not load the dentist profile.')).finally(() => setLoading(false));
  }, []);

  const update = (key: keyof DentistDraft, value: string | boolean) => setDraft(current => ({ ...current, [key]: value }));

  async function uploadPortrait(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true); setError(''); setNotice('');
    const form = new FormData(); form.set('image', file);
    try {
      const response = await fetch('/api/admin/dentist/upload', { method: 'POST', body: form });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not upload the portrait.');
      setDraft(current => ({ ...current, photo_url: data.imageUrl }));
      setNotice('Portrait uploaded. Save the profile to keep the new image.');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not upload the portrait.'); }
    finally { setBusy(false); event.target.value = ''; }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    const profile = {
      ...draft,
      years_experience: Number(draft.years_experience || 0),
      specializations: draft.specializations.split(',').map(value => value.trim()).filter(Boolean),
    };
    try {
      const response = await fetch('/api/admin/dentist', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ profile }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not save the dentist profile.');
      setNotice(profile.published ? 'Dentist profile saved and published on the homepage.' : 'Dentist profile saved as a draft.');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not save the dentist profile.'); }
    finally { setBusy(false); }
  }
  async function deleteProfile() {
    if (!window.confirm('Are you sure you want to delete and reset the dentist profile?')) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/admin/dentist', { method: 'DELETE' });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not delete the dentist profile.');
      setDraft(emptyDraft);
      setNotice('Dentist profile deleted and reset.');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not delete the dentist profile.'); }
    finally { setBusy(false); }
  }


  return <main className="admin-page dentist-admin-page">
    <header className="admin-header"><Link className="brand" href="/admin"><span className="brand-symbol"><svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M20 34C17 28 8 23 8 15.5 8 10.8 11.1 8 15.3 8 17.7 8 19.3 9.1 20 11c1-2 2.8-3 5-3 4.1 0 7 2.9 7 7.2 0 6.8-8.8 13.4-12 18.8Z" stroke="currentColor" strokeWidth="1.65" /></svg></span><span className="brand-copy"><b>REGAL</b><small>DENTAL CLINIC</small></span></Link><span>CLINIC ADMINISTRATION</span><Link href="/">VIEW PUBLIC SITE ↗</Link></header>
    <section className="admin-dashboard dentist-admin-dashboard">
      <div className="admin-title"><div><span className="admin-kicker">PUBLIC HOMEPAGE · TRUST & INTRODUCTION</span><h1>Dentist<br /><em>profile.</em></h1></div><Link className="admin-logout" href="/admin">← DASHBOARD</Link></div>
      <p className="dentist-admin-intro">Add verified professional details and a real portrait. The profile appears on the homepage only when you publish it.</p>
      <div className="admin-notices">{error && <p className="admin-error" role="alert">{error}{error.includes('Sign in') && <> <Link href="/admin">Open staff sign in ↗</Link></>}</p>}{notice && <p className="admin-success" role="status">{notice}</p>}</div>
      {loading ? <p className="admin-empty">Loading dentist profile…</p> : <form className="admin-case-form dentist-profile-form" onSubmit={save}>
        <label>DOCTOR NAME<input value={draft.full_name} onChange={event => update('full_name', event.target.value)} maxLength={160} placeholder="Dr. Full Name" required={draft.published} /></label>
        <label>QUALIFICATIONS<input value={draft.qualifications} onChange={event => update('qualifications', event.target.value)} maxLength={255} placeholder="BDS, FCPS …" required={draft.published} /></label>
        <label>PMDC REGISTRATION NUMBER<input value={draft.pmdc_registration} onChange={event => update('pmdc_registration', event.target.value)} maxLength={80} placeholder="Verified registration number" required={draft.published} /></label>
        <label>YEARS OF EXPERIENCE<input type="number" min="0" max="70" step="1" value={draft.years_experience} onChange={event => update('years_experience', event.target.value)} placeholder="Years" required={draft.published} /></label>
        <label className="admin-wide">SPECIALIZATIONS, COMMA SEPARATED<input value={draft.specializations} onChange={event => update('specializations', event.target.value)} maxLength={1000} placeholder="Restorative dentistry, Endodontics" required={draft.published} /><small>Add only services/areas the dentist is qualified to provide.</small></label>
        <label className="admin-wide">SHORT INTRODUCTION<textarea value={draft.introduction} onChange={event => update('introduction', event.target.value)} maxLength={1800} rows={6} placeholder="A short introduction written or approved by the dentist." required={draft.published} /></label>
        <label className="admin-wide">PORTRAIT IMAGE URL<input value={draft.photo_url} onChange={event => update('photo_url', event.target.value)} maxLength={1000} placeholder="HTTPS image URL or upload below" required={draft.published} /></label>
        <label className="admin-wide">UPLOAD PROFESSIONAL PORTRAIT<input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadPortrait} disabled={busy} /><small>JPEG, PNG, or WebP · up to 8 MB. The upload fills the portrait URL above.</small></label>
        {draft.photo_url && <div className="dentist-admin-preview admin-wide"><img src={draft.photo_url} alt={draft.photo_alt || 'Portrait preview'} /><span>PORTRAIT PREVIEW</span></div>}
        <label className="admin-wide">PORTRAIT ALT TEXT<input value={draft.photo_alt} onChange={event => update('photo_alt', event.target.value)} maxLength={200} placeholder="Professional portrait of Dr. …" required={draft.published} /></label>
        <label className="admin-wide">INTRODUCTION VIDEO URL, OPTIONAL<input value={draft.intro_video_url} onChange={event => update('intro_video_url', event.target.value)} maxLength={1000} placeholder="MP4/WebM HTTPS URL, YouTube link, or Vimeo link" /><small>Use a short video with the dentist’s approval. Supported: direct MP4/WebM, YouTube, or Vimeo.</small></label>
        <label className="admin-consent admin-wide"><input type="checkbox" checked={draft.published} onChange={event => update('published', event.target.checked)} /><span><b>Publish dentist profile on the homepage</b><small>Publishing requires a name, qualifications, PMDC number, experience, at least one specialization, introduction, and portrait.</small></span></label>
        <div className="admin-wide" style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button className="admin-submit" style={{ flex: 1 }} disabled={busy}>{busy ? 'SAVING PROFILE…' : 'SAVE DENTIST PROFILE ↗'}</button>
          <button type="button" onClick={deleteProfile} className="admin-delete" style={{ background: '#4a1515', color: '#f3f0e6', border: '1px solid #6b2626', padding: '15px 25px', fontSize: '8px', fontWeight: 700, letterSpacing: '.7px', cursor: 'pointer' }} disabled={busy}>DELETE / RESET PROFILE ↗</button>
        </div>
      </form>}
    </section>
  </main>;
}
