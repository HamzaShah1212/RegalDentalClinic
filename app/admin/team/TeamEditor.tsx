'use client';

import Link from 'next/link';
import BrandLogoClient from '@/components/BrandLogoClient';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';

type TeamMember = {
  id: number;
  full_name: string;
  designation: string;
  qualifications: string;
  biography: string;
  photo_url: string;
  photo_alt: string;
  sort_order: number;
  published: boolean;
};

type TeamDraft = Omit<TeamMember, 'id'>;

const emptyDraft: TeamDraft = {
  full_name: '',
  designation: '',
  qualifications: '',
  biography: '',
  photo_url: '',
  photo_alt: '',
  sort_order: 1,
  published: false,
};

export default function TeamEditor() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [draft, setDraft] = useState<TeamDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadMembers() {
    const response = await fetch('/api/admin/team', { cache: 'no-store' });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Could not load team members.');
    setMembers(data.members || []);
  }

  useEffect(() => {
    loadMembers()
      .catch(reason => setError(reason instanceof Error ? reason.message : 'Could not load team members.'))
      .finally(() => setLoading(false));
  }, []);

  function update<K extends keyof TeamDraft>(key: K, value: TeamDraft[K]) {
    setDraft(current => ({ ...current, [key]: value }));
  }

  async function uploadPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError('');
    setNotice('');
    const form = new FormData();
    form.set('image', file);
    try {
      const response = await fetch('/api/admin/team/upload', { method: 'POST', body: form });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not upload photo.');
      update('photo_url', data.imageUrl);
      setNotice('Photo uploaded. Save the team member to keep it.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not upload photo.');
    } finally {
      setBusy(false);
      event.target.value = '';
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch(editingId ? `/api/admin/team/${editingId}` : '/api/admin/team', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: draft.full_name,
          designation: draft.designation,
          qualifications: draft.qualifications,
          biography: draft.biography,
          photoUrl: draft.photo_url,
          photoAlt: draft.photo_alt,
          sortOrder: draft.sort_order,
          published: draft.published,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not save team member.');
      setDraft({ ...emptyDraft, sort_order: members.length + 1 });
      setEditingId(null);
      await loadMembers();
      setNotice(editingId ? 'Team member updated.' : 'Team member added.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not save team member.');
    } finally {
      setBusy(false);
    }
  }

  function editMember(member: TeamMember) {
    setEditingId(member.id);
    setDraft({
      full_name: member.full_name,
      designation: member.designation,
      qualifications: member.qualifications,
      biography: member.biography,
      photo_url: member.photo_url,
      photo_alt: member.photo_alt,
      sort_order: member.sort_order,
      published: member.published,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function deleteMember(id: number) {
    if (!window.confirm('Delete this team member?')) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/admin/team/${id}`, { method: 'DELETE' });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not delete team member.');
      await loadMembers();
      if (editingId === id) {
        setEditingId(null);
        setDraft({ ...emptyDraft, sort_order: members.length });
      }
      setNotice('Team member deleted.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not delete team member.');
    } finally {
      setBusy(false);
    }
  }

  return <main className="admin-page">
    <header className="admin-header">
      <BrandLogoClient href="/admin" ariaLabel="Admin dashboard" />
      <span>CLINIC ADMINISTRATION</span>
      <Link href="/team">VIEW PUBLIC TEAM ↗</Link>
    </header>
    <section className="admin-dashboard">
      <div className="admin-title">
        <div><span className="admin-kicker">PEOPLE · PROFILES · PHOTOS</span><h1>Meet the<br /><em>team.</em></h1></div>
        <Link className="admin-logout" href="/admin">← DASHBOARD</Link>
      </div>
      <div className="admin-notices">
        {error && <p className="admin-error" role="alert">{error}</p>}
        {notice && <p className="admin-success" role="status">{notice}</p>}
      </div>
      {loading ? <p className="admin-empty">Loading team…</p> : <>
        <form className="admin-case-form dentist-profile-form" onSubmit={save}>
          <label>FULL NAME<input value={draft.full_name} onChange={event => update('full_name', event.target.value)} maxLength={160} required placeholder="Dr. Ayesha Khan" /></label>
          <label>ROLE / DESIGNATION<input value={draft.designation} onChange={event => update('designation', event.target.value)} maxLength={160} placeholder="Dentist / Dental Hygienist" /></label>
          <label className="admin-wide">QUALIFICATIONS<input value={draft.qualifications} onChange={event => update('qualifications', event.target.value)} maxLength={255} placeholder="BDS, FCPS…" /></label>
          <label className="admin-wide">BIO<textarea value={draft.biography} onChange={event => update('biography', event.target.value)} maxLength={4000} rows={5} placeholder="A short introduction about this team member." /></label>
          <label className="admin-wide">PHOTO URL<input value={draft.photo_url} onChange={event => update('photo_url', event.target.value)} maxLength={1000} placeholder="HTTPS image URL or upload below" /></label>
          <label className="admin-wide">UPLOAD TEAM PHOTO<input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadPhoto} disabled={busy} /><small>JPEG, PNG or WebP · up to 8 MB</small></label>
          {draft.photo_url && <div className="dentist-admin-preview admin-wide"><img src={draft.photo_url} alt={draft.photo_alt || draft.full_name || 'Team member photo'} /><span>PHOTO PREVIEW</span></div>}
          <label className="admin-wide">PHOTO ALT TEXT<input value={draft.photo_alt} onChange={event => update('photo_alt', event.target.value)} maxLength={200} placeholder="Describe the team member photo" /></label>
          <label>DISPLAY ORDER<input type="number" min="0" max="9999" value={draft.sort_order} onChange={event => update('sort_order', Number(event.target.value))} /></label>
          <label className="admin-consent"><input type="checkbox" checked={draft.published} onChange={event => update('published', event.target.checked)} /><span><b>Publish profile</b><small>Published profiles appear on the public Team page.</small></span></label>
          <div className="admin-wide" style={{ display: 'flex', gap: 12 }}>
            <button className="admin-submit" disabled={busy}>{busy ? 'SAVING…' : editingId ? 'UPDATE TEAM MEMBER ↗' : 'ADD TEAM MEMBER ↗'}</button>
            {editingId && <button type="button" className="admin-delete" onClick={() => { setEditingId(null); setDraft({ ...emptyDraft, sort_order: members.length + 1 }); }}>CANCEL</button>}
          </div>
        </form>
        <section className="admin-cases">
          <h2>Team members</h2>
          {members.length === 0 && <p className="admin-empty">No profiles yet. Add the first team member above.</p>}
          {members.map(member => <article key={member.id} className="admin-case-row">
            <div><span>{member.published ? 'PUBLISHED' : 'DRAFT'} · ORDER {member.sort_order}</span><h3>{member.full_name}</h3><p>{member.designation}{member.qualifications ? ` · ${member.qualifications}` : ''}</p></div>
            {member.photo_url && <img src={member.photo_url} alt={member.photo_alt || member.full_name} style={{ width: 72, height: 72, objectFit: 'cover' }} />}
            <div><button disabled={busy} onClick={() => editMember(member)}>EDIT</button><button disabled={busy} onClick={() => deleteMember(member.id)}>DELETE</button></div>
          </article>)}
        </section>
      </>}
    </section>
  </main>;
}
