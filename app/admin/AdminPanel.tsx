'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import BrandLogoClient from '@/components/BrandLogoClient';
import { DEFAULT_HERO_CONTENT, type HeroContent } from '@/lib/home-content-types';

type AdminCase = { id: number; title: string; treatment: string; summary: string; consent_confirmed: 0 | 1; published: 0 | 1; created_at: string };
type AdminPreview = { id: number; label: string; title: string; description: string; step_one: string; step_two: string; step_three: string; is_active: 0 | 1; sort_order: number; created_at: string };
type AdminVideo = { id: number; title: string; treatment: string; description: string | null; video_mime: string; original_filename: string; consent_confirmed: 0 | 1; published: 0 | 1; created_at: string };
type AdminService = { id: number; slug: string; code: string; title: string; description: string; details: string; treatment_price?: string; treatment_duration?: string; required_visits?: string; aftercare?: string; warranty_policy?: string; tags: string[]; tone: string; symbol: string; image_url: string; image_alt: string; sort_order: number; published: 0 | 1 };
type Appointment = { id: number; full_name: string; phone: string; email: string | null; treatment: string; appointment_date: string; time_slot: string; notes: string | null; status: string; created_at: string };
type ContactMessage = { id: number; name: string; phone: string; message: string; status: string; created_at: string };
type DashboardStats = { appointments: { total: number; pending: number; today: number }; messages: { total: number; unread: number }; cases: { total: number; published: number }; previews: { total: number; active: number } };
type ServiceDraft = { slug: string; code: string; title: string; description: string; details: string; treatmentPrice: string; treatmentDuration: string; requiredVisits: string; aftercare: string; warrantyPolicy: string; tags: string; tone: string; symbol: string; imageUrl: string; imageAlt: string; sortOrder: number; published: boolean };

const emptyServiceDraft: ServiceDraft = { slug: '', code: '', title: '', description: '', details: '', treatmentPrice: '', treatmentDuration: '', requiredVisits: '', aftercare: '', warrantyPolicy: '', tags: '', tone: 'sage', symbol: '✳', imageUrl: '', imageAlt: '', sortOrder: 1, published: false };

const heroFieldGroups: { title: string; fields: { key: keyof HeroContent; label: string; multiline?: boolean }[] }[] = [
  { title: 'Main headline and introduction', fields: [
    { key: 'kicker', label: 'Small heading above title' }, { key: 'location', label: 'Location text' },
    { key: 'headline_first', label: 'Headline line 1' }, { key: 'headline_second', label: 'Headline line 2' }, { key: 'headline_emphasis', label: 'Gold emphasis text' },
    { key: 'intro', label: 'Introduction paragraph', multiline: true },
  ] },
  { title: 'Buttons and short note', fields: [
    { key: 'primary_label', label: 'Main button label' }, { key: 'primary_url', label: 'Main button link' },
    { key: 'secondary_label', label: 'Second button label' }, { key: 'secondary_url', label: 'Second button link' },
    { key: 'footnote_title', label: 'Note title' }, { key: 'footnote_text', label: 'Note text' },
  ] },
  { title: 'Scroll image scene', fields: [
    { key: 'immersive_kicker', label: 'Scene small heading' }, { key: 'immersive_first', label: 'Scene headline line 1' }, { key: 'immersive_second', label: 'Scene headline line 2' },
    { key: 'immersive_image_url', label: 'Scene image HTTPS URL' },
  ] },
  { title: 'Hero photo and floating card', fields: [
    { key: 'hero_image_url', label: 'Hero photo HTTPS URL' }, { key: 'floating_label', label: 'Floating card label' },
    { key: 'floating_first', label: 'Floating card line 1' }, { key: 'floating_second', label: 'Floating card line 2' },
    { key: 'floating_link_label', label: 'Floating card link label' }, { key: 'floating_link_url', label: 'Floating card link' },
    { key: 'side_note_first', label: 'Right side note line 1' }, { key: 'side_note_second', label: 'Right side note line 2' },
  ] },
];

async function readJson(response: Response) {
  return response.json().catch(() => ({})) as Promise<{ error?: string; imageUrl?: string; cases?: AdminCase[]; previews?: AdminPreview[]; videos?: AdminVideo[]; services?: AdminService[]; appointments?: Appointment[]; messages?: ContactMessage[]; stats?: DashboardStats; hero?: HeroContent }>;
}

export type AdminSection = 'dashboard' | 'appointments' | 'messages' | 'previews' | 'cases' | 'hero' | 'videos' | 'services' | 'dentist' | 'clinic' | 'blogs' | 'gallery';

export default function AdminPage({ section = 'dashboard' }: { section?: AdminSection }) {
  const [signedIn, setSignedIn] = useState(false);
  const [checking, setChecking] = useState(true);
  const [cases, setCases] = useState<AdminCase[]>([]);
  const [previews, setPreviews] = useState<AdminPreview[]>([]);
  const [videos, setVideos] = useState<AdminVideo[]>([]);
  const [services, setServices] = useState<AdminService[]>([]);
  const [serviceDraft, setServiceDraft] = useState<ServiceDraft>(emptyServiceDraft);
  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [hero, setHero] = useState<HeroContent>(DEFAULT_HERO_CONTENT);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [editingCaseId, setEditingCaseId] = useState<number | null>(null);
  const [caseTitle, setCaseTitle] = useState('');
  const [caseTreatment, setCaseTreatment] = useState('');
  const [caseSummary, setCaseSummary] = useState('');
  const [caseConsent, setCaseConsent] = useState(false);
  const [casePublished, setCasePublished] = useState(false);

  function startEditCase(item: AdminCase) {
    setEditingCaseId(item.id);
    setCaseTitle(item.title);
    setCaseTreatment(item.treatment);
    setCaseSummary(item.summary);
    setCaseConsent(item.consent_confirmed === 1);
    setCasePublished(item.published === 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEditCase() {
    setEditingCaseId(null);
    setCaseTitle('');
    setCaseTreatment('');
    setCaseSummary('');
    setCaseConsent(false);
    setCasePublished(false);
  }

  async function saveCase(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      const url = editingCaseId ? `/api/admin/cases/${editingCaseId}` : '/api/admin/cases';
      const method = editingCaseId ? 'PATCH' : 'POST';
      const response = await fetch(url, { method, body: form });
      const data = await readJson(response);
      if (!response.ok) { setError(data.error || 'Could not save this case.'); return; }
      formElement.reset();
      cancelEditCase();
      setNotice(editingCaseId ? 'Case updated successfully in MySQL.' : 'Before and after photos saved to MySQL.');
      await loadCases();
    } catch {
      setError('Could not connect to MySQL. Check your database setup.');
    } finally {
      setBusy(false);
    }
  }


  const loadCases = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/cases', { cache: 'no-store' });
      const data = await readJson(response);
      if (response.status === 401) { setSignedIn(false); return; }
      setSignedIn(true);
      if (!response.ok) { setError(data.error || 'Could not load cases.'); return; }
      setCases(data.cases || []);
      setError('');
    } catch {
      setError('Could not connect to the admin API.');
    } finally {
      setChecking(false);
    }
  }, []);

  const loadPreviews = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/previews', { cache: 'no-store' });
      const data = await readJson(response);
      if (response.status === 401) { setSignedIn(false); return; }
      setSignedIn(true);
      if (!response.ok) { setError(data.error || 'Could not load homepage previews.'); return; }
      setPreviews(data.previews || []);
    } catch {
      setError('Could not connect to the homepage preview API.');
    }
  }, []);

  const loadDashboard = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/dashboard', { cache: 'no-store' });
      const data = await readJson(response);
      if (response.status === 401) { setSignedIn(false); return; }
      setSignedIn(true);
      if (!response.ok) { setError(data.error || 'Could not load dashboard data.'); return; }
      setAppointments(data.appointments || []); setMessages(data.messages || []); setStats(data.stats || null);
    } catch { setError('Could not connect to the admin dashboard API.'); }
  }, []);

  const loadHero = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/hero', { cache: 'no-store' });
      const data = await readJson(response);
      if (response.status === 401) { setSignedIn(false); return; }
      setSignedIn(true);
      if (!response.ok) { setError(data.error || 'Could not load hero content.'); return; }
      if (data.hero) setHero(data.hero);
    } catch { setError('Could not connect to the homepage editor.'); }
  }, []);

  const loadVideos = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/videos', { cache: 'no-store' });
      const data = await readJson(response);
      if (response.status === 401) { setSignedIn(false); return; }
      setSignedIn(true);
      if (!response.ok) { setError(data.error || 'Could not load treatment videos.'); return; }
      setVideos(data.videos || []);
    } catch { setError('Could not connect to the treatment videos API.'); }
  }, []);

  const loadServices = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/services', { cache: 'no-store' });
      const data = await readJson(response);
      if (response.status === 401) { setSignedIn(false); return; }
      setSignedIn(true);
      if (!response.ok) { setError(data.error || 'Could not load services.'); return; }
      setServices(data.services || []);
    } catch { setError('Could not connect to the services API.'); }
  }, []);

  const loadAll = useCallback(async () => {
    await Promise.all([loadCases(), loadPreviews(), loadDashboard(), loadHero(), loadVideos(), loadServices()]);
  }, [loadCases, loadPreviews, loadDashboard, loadHero, loadVideos, loadServices]);

  useEffect(() => { void loadAll(); }, [loadAll]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: form.get('username'), password: form.get('password') }) });
      const data = await readJson(response);
      if (!response.ok) { setError(data.error || 'Could not sign in.'); return; }
      setSignedIn(true);
      await loadAll();
    } catch {
      setError('Could not connect to the admin API.');
    } finally {
      setBusy(false);
    }
  }

  async function addCase(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      const response = await fetch('/api/admin/cases', { method: 'POST', body: form });
      const data = await readJson(response);
      if (!response.ok) { setError(data.error || 'Could not save this case.'); return; }
      formElement.reset();
      setNotice('Before and after photos saved to MySQL.');
      await loadCases();
    } catch {
      setError('Could not connect to MySQL. Check your database setup.');
    } finally {
      setBusy(false);
    }
  }

  async function addPreview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    const formElement = event.currentTarget;
    try {
      const response = await fetch('/api/admin/previews', { method: 'POST', body: new FormData(formElement) });
      const data = await readJson(response);
      if (!response.ok) { setError(data.error || 'Could not save this homepage preview.'); return; }
      formElement.reset();
      setNotice('Homepage comparison preview saved separately from gallery cases.');
      await loadPreviews();
    } catch {
      setError('Could not connect to the homepage preview API.');
    } finally { setBusy(false); }
  }

  async function changePreviewActive(item: AdminPreview) {
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/admin/previews/${item.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isActive: !item.is_active }) });
      const data = await readJson(response);
      if (!response.ok) { setError(data.error || 'Could not update this preview.'); return; }
      setNotice(item.is_active ? 'Homepage preview hidden.' : 'Homepage preview is now live.');
      await loadPreviews();
    } catch { setError('Could not update this homepage preview.'); }
    finally { setBusy(false); }
  }

  async function deletePreview(item: AdminPreview) {
    if (!window.confirm(`Delete homepage preview “${item.label}” and both stored images?`)) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/admin/previews/${item.id}`, { method: 'DELETE' });
      const data = await readJson(response);
      if (!response.ok) { setError(data.error || 'Could not delete this preview.'); return; }
      setNotice('Homepage preview and images deleted.');
      await loadPreviews();
    } catch { setError('Could not delete this homepage preview.'); }
    finally { setBusy(false); }
  }

  async function changePublished(item: AdminCase) {
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/admin/cases/${item.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ published: !item.published }) });
      const data = await readJson(response);
      if (!response.ok) { setError(data.error || 'Could not update this case.'); return; }
      setNotice(item.published ? 'Case removed from the public gallery.' : 'Case is now visible in the public gallery.');
      await loadCases();
    } catch { setError('Could not update this case.'); }
    finally { setBusy(false); }
  }

  async function deleteCase(item: AdminCase) {
    if (!window.confirm(`Delete “${item.title}” and both stored photos?`)) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/admin/cases/${item.id}`, { method: 'DELETE' });
      const data = await readJson(response);
      if (!response.ok) { setError(data.error || 'Could not delete this case.'); return; }
      setNotice('Case and photos deleted from MySQL.');
      await loadCases();
    } catch { setError('Could not delete this case.'); }
    finally { setBusy(false); }
  }

  async function signOut() {
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => undefined);
    setSignedIn(false); setCases([]); setPreviews([]); setVideos([]); setServices([]); setAppointments([]); setMessages([]); setStats(null); setNotice(''); setError('');
  }

  async function updateRecord(kind: 'appointment' | 'message', id: number, status: string) {
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/admin/dashboard', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, id, status }) });
      const data = await readJson(response);
      if (!response.ok) { setError(data.error || 'Could not update this record.'); return; }
      setNotice(kind === 'appointment' ? 'Appointment status updated.' : 'Contact message status updated.');
      await loadDashboard();
    } catch { setError('Could not update this record.'); }
    finally { setBusy(false); }
  }

  async function saveHero(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/admin/hero', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hero }) });
      const data = await readJson(response);
      if (!response.ok) { setError(data.error || 'Could not save homepage hero content.'); return; }
      if (data.hero) setHero(data.hero);
      setNotice('Homepage hero content saved. Refresh the public homepage to see the changes.');
    } catch { setError('Could not save homepage hero content.'); }
    finally { setBusy(false); }
  }

  async function addVideo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    const formElement = event.currentTarget;
    try {
      const response = await fetch('/api/admin/videos', { method: 'POST', body: new FormData(formElement) });
      const data = await readJson(response);
      if (!response.ok) { setError(data.error || 'Could not save the video.'); return; }
      formElement.reset();
      setNotice('Treatment video saved. It is available on the Treatment Videos page if published.');
      await loadVideos();
    } catch { setError('Could not upload the video. Check the connection and file size.'); }
    finally { setBusy(false); }
  }

  async function changeVideoPublished(item: AdminVideo) {
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/admin/videos/${item.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ published: !item.published }) });
      const data = await readJson(response);
      if (!response.ok) { setError(data.error || 'Could not update this video.'); return; }
      setNotice(item.published ? 'Video hidden from the Treatment Videos page.' : 'Video published on the Treatment Videos page.');
      await loadVideos();
    } catch { setError('Could not update this video.'); }
    finally { setBusy(false); }
  }

  async function deleteVideo(item: AdminVideo) {
    if (!window.confirm(`Delete “${item.title}” and the uploaded video file?`)) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/admin/videos/${item.id}`, { method: 'DELETE' });
      const data = await readJson(response);
      if (!response.ok) { setError(data.error || 'Could not delete this video.'); return; }
      setNotice('Treatment video and file deleted.');
      await loadVideos();
    } catch { setError('Could not delete this video.'); }
    finally { setBusy(false); }
  }

  function editService(item: AdminService) {
    setEditingServiceId(item.id);
    setServiceDraft({ slug: item.slug, code: item.code, title: item.title, description: item.description, details: item.details, treatmentPrice: item.treatment_price || '', treatmentDuration: item.treatment_duration || '', requiredVisits: item.required_visits || '', aftercare: item.aftercare || '', warrantyPolicy: item.warranty_policy || '', tags: item.tags.join(', '), tone: item.tone, symbol: item.symbol, imageUrl: item.image_url, imageAlt: item.image_alt, sortOrder: item.sort_order, published: item.published === 1 });
    setError(''); setNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetServiceForm() {
    setEditingServiceId(null); setServiceDraft({ ...emptyServiceDraft, sortOrder: services.length + 1 });
  }

  async function uploadServiceImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true); setError(''); setNotice('');
    const form = new FormData();
    form.set('image', file);
    try {
      const response = await fetch('/api/admin/services/upload', { method: 'POST', body: form });
      const data = await readJson(response);
      if (!response.ok || !data.imageUrl) { setError(data.error || 'Could not upload this image.'); return; }
      setServiceDraft(current => ({ ...current, imageUrl: data.imageUrl! }));
      setNotice('Image uploaded. Save the service to publish the image.');
    } catch { setError('Could not upload this image.'); }
    finally { event.target.value = ''; setBusy(false); }
  }

  async function saveService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    const payload = { ...serviceDraft, tags: serviceDraft.tags.split(',').map(tag => tag.trim()).filter(Boolean), sortOrder: Number(serviceDraft.sortOrder) };
    try {
      const response = await fetch(editingServiceId ? `/api/admin/services/${editingServiceId}` : '/api/admin/services', { method: editingServiceId ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await readJson(response);
      if (!response.ok) { setError(data.error || 'Could not save this service.'); return; }
      setNotice(editingServiceId ? 'Service updated.' : 'Service added.');
      resetServiceForm();
      await loadServices();
    } catch { setError('Could not save this service.'); }
    finally { setBusy(false); }
  }

  async function toggleService(item: AdminService) {
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/admin/services/${item.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ published: !item.published }) });
      const data = await readJson(response);
      if (!response.ok) { setError(data.error || 'Could not change service visibility.'); return; }
      setNotice(item.published ? 'Service hidden from the care menu.' : 'Service published in the care menu.');
      await loadServices();
    } catch { setError('Could not change service visibility.'); }
    finally { setBusy(false); }
  }

  async function deleteService(item: AdminService) {
    if (!window.confirm(`Delete “${item.title}” and its public detail page?`)) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/admin/services/${item.id}`, { method: 'DELETE' });
      const data = await readJson(response);
      if (!response.ok) { setError(data.error || 'Could not delete this service.'); return; }
      if (editingServiceId === item.id) resetServiceForm();
      setNotice('Service deleted.');
      await loadServices();
    } catch { setError('Could not delete this service.'); }
    finally { setBusy(false); }
  }

  return <main className="admin-page">
    <header className="admin-header"><BrandLogoClient href="/" ariaLabel="Regal Dental Clinic home" /><span>CLINIC ADMINISTRATION</span><Link href="/before-after">VIEW PUBLIC GALLERY ↗</Link></header>

    {checking ? <div className="admin-loading">Checking admin session…</div> : !signedIn ? <section className="admin-login"><span className="admin-kicker">SECURE STAFF AREA</span><h1>Sign in to<br /><em>manage content.</em></h1><p>Manage separate homepage previews and patient-consented gallery cases.</p><form onSubmit={signIn}><label>ADMIN USERNAME<input name="username" autoComplete="username" required /></label><label>PASSWORD<input type="password" name="password" autoComplete="current-password" required /></label><button className="admin-submit" disabled={busy}>{busy ? 'SIGNING IN…' : 'SIGN IN ↗'}</button></form>{error && <p className="admin-error" role="alert">{error}</p>}<small>Admin credentials are read from the server environment and are never sent to the browser for storage.</small></section> : <section className="admin-dashboard">
      <div className="admin-title"><div><span className="admin-kicker">REGAL DENTAL CLINIC · STAFF</span><h1>{section === 'dashboard' ? <>Clinic<br /><em>dashboard.</em></> : <>{({ appointments: 'Appointments', messages: 'Messages', previews: 'Homepage previews', cases: 'Gallery cases', hero: 'Homepage hero', videos: 'Treatment videos', services: 'Services', dentist: 'Dentist profile', team: 'Team members', clinic: 'Clinic information', blogs: 'Dental blogs', gallery: 'Clinic gallery' } as const)[section]}<br /><em>manager.</em></>}</h1></div><button className="admin-logout" onClick={signOut}>SIGN OUT ↗</button></div>
      <div className="admin-notices">{error && <p className="admin-error" role="alert">{error}</p>}{notice && <p className="admin-success" role="status">{notice}</p>}</div>
      <nav className="admin-nav" aria-label="Admin sections">{[['dashboard','Overview','/admin'],['logo','Site logo','/admin/logo'],['hero','Homepage hero','/admin/hero'],['dentist','Dentist profile','/admin/dentist'],['team','Team members','/admin/team'],['clinic','Clinic information','/admin/clinic'],['gallery','Clinic gallery','/admin/gallery'],['blogs','Dental blogs','/admin/blogs'],['services','Services','/admin/services'],['videos','Treatment videos','/admin/videos'],['appointments','Appointments','/admin/appointments'],['messages','Messages','/admin/messages'],['previews','Homepage previews','/admin/previews'],['cases','Gallery cases','/admin/cases']].map(([key,label,href]) => <Link key={key} href={href} aria-current={section === key ? 'page' : undefined} className={section === key ? 'is-active' : ''}>{label}{key === 'appointments' && stats ? <b>{stats.appointments.pending}</b> : key === 'messages' && stats ? <b>{stats.messages.unread}</b> : null}</Link>)}</nav>
      {section === 'dashboard' && stats && <section className="admin-stat-grid" aria-label="Clinic overview">
        <article><span>APPOINTMENTS</span><strong>{stats.appointments.total}</strong><small>{stats.appointments.pending} pending · {stats.appointments.today} today</small></article>
        <article><span>CONTACT MESSAGES</span><strong>{stats.messages.total}</strong><small>{stats.messages.unread} unread</small></article>
        <article><span>GALLERY CASES</span><strong>{stats.cases.total}</strong><small>{stats.cases.published} public</small></article>
        <article><span>HOMEPAGE PREVIEWS</span><strong>{stats.previews.total}</strong><small>{stats.previews.active} live</small></article>
      </section>}
      {section === 'dashboard' && <section className="admin-shortcuts"><Link href="/admin/appointments"><span>01 · FRONT DESK</span><b>Review appointments <em>↗</em></b><small>{stats?.appointments.pending ?? 0} waiting for follow up</small></Link><Link href="/admin/messages"><span>02 · INBOX</span><b>Read contact messages <em>↗</em></b><small>{stats?.messages.unread ?? 0} unread messages</small></Link><Link href="/admin/previews"><span>03 · HOMEPAGE</span><b>Manage previews <em>↗</em></b><small>{stats?.previews.active ?? 0} currently live</small></Link><Link href="/admin/cases"><span>04 · GALLERY</span><b>Manage case studies <em>↗</em></b><small>{stats?.cases.published ?? 0} published cases</small></Link><Link href="/admin/hero"><span>05 · HOMEPAGE HERO</span><b>Edit hero content <em>↗</em></b><small>Change headings, links, and hero images</small></Link><Link href="/admin/videos"><span>06 · TREATMENT VIDEOS</span><b>Manage treatment videos <em>↗</em></b><small>{videos.filter(video => video.published).length} published on the Treatment Videos page</small></Link></section>}
      {section === 'dashboard' && <section className="admin-shortcuts"><Link href="/admin/appointments"><span>01 · FRONT DESK</span><b>Review appointments <em>↗</em></b><small>{stats?.appointments.pending ?? 0} waiting for follow up</small></Link><Link href="/admin/messages"><span>02 · INBOX</span><b>Read contact messages <em>↗</em></b><small>{stats?.messages.unread ?? 0} unread messages</small></Link><Link href="/admin/services"><span>03 · CARE MENU</span><b>Manage services <em>↗</em></b><small>{services.filter(service => service.published).length} visible treatment pages</small></Link><Link href="/admin/previews"><span>04 · HOMEPAGE</span><b>Manage previews <em>↗</em></b><small>{stats?.previews.active ?? 0} currently live</small></Link><Link href="/admin/cases"><span>05 · GALLERY</span><b>Manage case studies <em>↗</em></b><small>{stats?.cases.published ?? 0} published cases</small></Link><Link href="/admin/hero"><span>06 · HOMEPAGE HERO</span><b>Edit hero content <em>↗</em></b><small>Change headings, links, and hero images</small></Link><Link href="/admin/videos"><span>07 · TREATMENT VIDEOS</span><b>Manage treatment videos <em>↗</em></b><small>{videos.filter(video => video.published).length} published on the Treatment Videos page</small></Link><Link href="/admin/logo"><span>08 · BRANDING</span><b>Change site logo <em>↗</em></b><small>Upload a custom logo and update brand text</small></Link></section>}
      {section === 'hero' && <section className="admin-hero-editor"><div className="admin-hero-editor-intro"><span className="admin-kicker">PUBLIC HOMEPAGE · HERO</span><h2>Edit the first thing<br />patients <em>see.</em></h2><p>Update hero text, links, and image URLs. Changes appear on the homepage after saving.</p></div><form className="admin-case-form" onSubmit={saveHero}>{heroFieldGroups.map(group => <fieldset className="admin-hero-group admin-wide" key={group.title}><legend>{group.title}</legend><div className="admin-case-form">{group.fields.map(field => <label className={field.multiline || field.key.endsWith('_url') ? 'admin-wide' : ''} key={field.key}>{field.label}{field.multiline ? <textarea rows={3} maxLength={600} value={hero[field.key]} onChange={event => setHero(current => ({ ...current, [field.key]: event.target.value }))} required /> : <input maxLength={field.key.endsWith('_url') ? 1000 : 160} type="text" value={hero[field.key]} onChange={event => setHero(current => ({ ...current, [field.key]: event.target.value }))} required />}</label>)}</div></fieldset>)}<button className="admin-submit admin-wide" disabled={busy}>{busy ? 'SAVING HOMEPAGE…' : 'SAVE HOMEPAGE HERO ↗'}</button></form></section>}
      {section === 'services' && <><section className="admin-form-wrap"><div><span className="admin-kicker">PUBLIC CARE MENU · TREATMENT DETAIL PAGES</span><h2>{editingServiceId ? 'Edit this' : 'Add a new'}<br /><em>service.</em></h2><p>Each published service appears in the homepage care menu and opens its own public detail page.</p></div><form className="admin-case-form" onSubmit={saveService}>
        <label>SERVICE NAME<input value={serviceDraft.title} onChange={event => setServiceDraft(current => ({ ...current, title: event.target.value }))} maxLength={160} required /></label>
        <label>URL SLUG<input value={serviceDraft.slug} onChange={event => setServiceDraft(current => ({ ...current, slug: event.target.value }))} maxLength={180} placeholder="Leave blank to create from service name" /></label>
        <label>SHORT LABEL<input value={serviceDraft.code} onChange={event => setServiceDraft(current => ({ ...current, code: event.target.value }))} maxLength={100} placeholder="e.g. PREVENT & PROTECT" required /></label>
        <label>ORDER<input type="number" min="0" max="9999" value={serviceDraft.sortOrder} onChange={event => setServiceDraft(current => ({ ...current, sortOrder: Number(event.target.value) }))} required /></label>
        <label className="admin-wide">SHORT DESCRIPTION<textarea rows={3} maxLength={700} value={serviceDraft.description} onChange={event => setServiceDraft(current => ({ ...current, description: event.target.value }))} required /></label>
        <label className="admin-wide">FULL SERVICE DETAILS<textarea rows={8} maxLength={12000} value={serviceDraft.details} onChange={event => setServiceDraft(current => ({ ...current, details: event.target.value }))} placeholder="Add what the service is, what happens during a visit, possible next steps, and aftercare. Separate paragraphs with a blank line." required /></label>
        <label>TREATMENT PRICE (OPTIONAL)<input value={serviceDraft.treatmentPrice} onChange={event => setServiceDraft(current => ({ ...current, treatmentPrice: event.target.value }))} maxLength={180} placeholder="PKR … or From PKR …" /></label>
        <label>TREATMENT DURATION (OPTIONAL)<input value={serviceDraft.treatmentDuration} onChange={event => setServiceDraft(current => ({ ...current, treatmentDuration: event.target.value }))} maxLength={180} placeholder="45–60 minutes" /></label>
        <label>NUMBER OF VISITS (OPTIONAL)<input value={serviceDraft.requiredVisits} onChange={event => setServiceDraft(current => ({ ...current, requiredVisits: event.target.value }))} maxLength={180} placeholder="Usually 1–2 visits" /></label>
        <label className="admin-wide">AFTERCARE INSTRUCTIONS (OPTIONAL)<textarea rows={4} maxLength={5000} value={serviceDraft.aftercare} onChange={event => setServiceDraft(current => ({ ...current, aftercare: event.target.value }))} placeholder="Post-treatment instructions approved by the dentist." /></label>
        <label className="admin-wide">WARRANTY POLICY, IF ANY (OPTIONAL)<textarea rows={3} maxLength={3000} value={serviceDraft.warrantyPolicy} onChange={event => setServiceDraft(current => ({ ...current, warrantyPolicy: event.target.value }))} placeholder="Warranty terms, exclusions and review period." /></label>
        <label className="admin-wide">TAGS, COMMA SEPARATED<input value={serviceDraft.tags} onChange={event => setServiceDraft(current => ({ ...current, tags: event.target.value }))} placeholder="Assessment, Treatment options, Aftercare" required /></label>
        <label>COLOUR STYLE<select value={serviceDraft.tone} onChange={event => setServiceDraft(current => ({ ...current, tone: event.target.value }))}><option value="sage">Sage</option><option value="cream">Cream</option><option value="rose">Rose</option><option value="blue">Blue</option><option value="gold">Gold</option><option value="green">Green</option></select></label>
        <label>SYMBOL<input value={serviceDraft.symbol} onChange={event => setServiceDraft(current => ({ ...current, symbol: event.target.value }))} maxLength={12} required /></label>
        <label className="admin-wide">IMAGE URL<input type="text" value={serviceDraft.imageUrl} onChange={event => setServiceDraft(current => ({ ...current, imageUrl: event.target.value }))} required /></label>
        <label className="admin-wide">UPLOAD IMAGE<input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadServiceImage} disabled={busy} /><small>JPEG, PNG, or WebP · up to 8 MB. Uploading fills the image URL above.</small></label>
        <label className="admin-wide">IMAGE ALT TEXT<input value={serviceDraft.imageAlt} onChange={event => setServiceDraft(current => ({ ...current, imageAlt: event.target.value }))} maxLength={200} required /></label>
        <label className="admin-consent admin-wide"><input type="checkbox" checked={serviceDraft.published} onChange={event => setServiceDraft(current => ({ ...current, published: event.target.checked }))} /><span><b>Publish this service</b><small>Published services appear in the public care menu and have a detail page.</small></span></label>
        <button className="admin-submit admin-wide" disabled={busy}>{busy ? 'SAVING SERVICE…' : editingServiceId ? 'UPDATE SERVICE ↗' : 'ADD SERVICE ↗'}</button>
        {editingServiceId && <button type="button" className="admin-refresh admin-wide" disabled={busy} onClick={resetServiceForm}>CANCEL EDITING</button>}
      </form></section><section className="admin-cases"><div className="admin-cases-heading"><div><span className="admin-kicker">CARE MENU LIBRARY</span><h2>Services <em>({services.length})</em></h2></div><button className="admin-refresh" disabled={busy} onClick={() => void loadServices()}>REFRESH ↻</button></div>{!services.length ? <p className="admin-empty">No services found. Apply migration 005_services.sql or add your first service above.</p> : <div className="admin-case-list">{services.map(item => <article className="admin-case-row" key={item.id}><div className="admin-service-admin-copy"><span>SERVICE {String(item.sort_order).padStart(2, '0')} · {item.published ? 'PUBLIC' : 'DRAFT'} · /services/{item.slug}</span><h3>{item.title}</h3><p>{item.description}</p></div><div><Link className="admin-publish" href={`/services/${item.slug}`} target="_blank">VIEW</Link><button className="admin-publish" disabled={busy} onClick={() => editService(item)}>EDIT</button><button className="admin-publish" disabled={busy} onClick={() => void toggleService(item)}>{item.published ? 'HIDE' : 'PUBLISH'}</button><button className="admin-delete" disabled={busy} onClick={() => void deleteService(item)}>DELETE</button></div></article>)}</div>}</section></>}
      {section === 'videos' && <><section className="admin-form-wrap"><div><span className="admin-kicker">TREATMENT VIDEOS · SEPARATE WEBSITE PAGE</span><h2>Add a treatment<br /><em>video.</em></h2><p>Upload an MP4 or WebM treatment video or provide a YouTube/Vimeo link. Confirm patient permission if anyone is identifiable.</p></div><form className="admin-case-form" onSubmit={addVideo}><label>VIDEO TITLE<input name="title" maxLength={160} placeholder="e.g. What to expect during a cleaning" required /></label><label>TREATMENT<input name="treatment" maxLength={120} placeholder="e.g. Check-up and cleaning" required /></label><label className="admin-wide">DESCRIPTION<textarea name="description" maxLength={2000} rows={3} placeholder="A short caption for this treatment video." /></label><label className="admin-wide">TREATMENT VIDEO URL (YOUTUBE, VIMEO, OR MP4)<input name="videoUrl" maxLength={1000} placeholder="https://www.youtube.com/watch?v=... or MP4 URL" /><small>Alternative to uploading a video file below.</small></label><label className="admin-wide">OR UPLOAD TREATMENT VIDEO FILE<input name="video" type="file" accept="video/mp4,video/webm,.mp4,.webm" /><small>MP4 or WebM · up to 50 MB</small></label><label className="admin-consent admin-wide"><input type="checkbox" name="consentConfirmed" value="true" required /><span><b>Patient permission confirmed *</b><small>I confirm permission to store and display this video if a patient is identifiable.</small></span></label><label className="admin-consent admin-wide"><input type="checkbox" name="published" value="true" /><span><b>Publish on Treatment Videos page</b><small>Leave unchecked to save as a private draft.</small></span></label><button className="admin-submit admin-wide" disabled={busy}>{busy ? 'SAVING VIDEO…' : 'SAVE TREATMENT VIDEO ↗'}</button></form></section><section className="admin-cases"><div className="admin-cases-heading"><div><span className="admin-kicker">TREATMENT VIDEO LIBRARY</span><h2>Videos <em>({videos.length})</em></h2></div><button className="admin-refresh" disabled={busy} onClick={() => void loadVideos()}>REFRESH ↻</button></div>{!videos.length ? <p className="admin-empty">No treatment videos yet. Upload a video above.</p> : <div className="admin-case-list">{videos.map(item => <article className="admin-case-row" key={item.id}><div><span>VIDEO {String(item.id).padStart(3, '0')} · {item.published ? 'LIVE ON TREATMENT VIDEOS PAGE' : 'DRAFT'} · {item.consent_confirmed ? 'CONSENT CONFIRMED' : 'NO CONSENT'}</span><h3>{item.title}</h3><p>{item.treatment} · {item.original_filename}</p></div><div><button className="admin-publish" disabled={busy || item.consent_confirmed !== 1} onClick={() => void changeVideoPublished(item)}>{item.published ? 'HIDE' : 'PUBLISH'}</button><button className="admin-delete" disabled={busy} onClick={() => void deleteVideo(item)}>DELETE</button></div></article>)}</div>}</section></>}
      {section === 'appointments' &&       <section className="admin-cases admin-inbox"><div className="admin-cases-heading"><div><span className="admin-kicker">01 / WEBSITE BOOKINGS</span><h2>Appointments <em>({stats?.appointments.total ?? appointments.length})</em></h2></div><button className="admin-refresh" disabled={busy} onClick={() => void loadDashboard()}>REFRESH ↻</button></div>
        {!appointments.length ? <p className="admin-empty">No appointments have been submitted yet.</p> : <div className="admin-table-wrap"><table className="admin-data-table"><thead><tr><th>Patient</th><th>Requested slot</th><th>Treatment</th><th>Contact</th><th>Notes</th><th>Status</th></tr></thead><tbody>{appointments.map(item => <tr key={item.id}><td><b>{item.full_name}</b><small>#{item.id} · {new Date(item.created_at).toLocaleDateString()}</small></td><td>{new Date(`${String(item.appointment_date).slice(0, 10)}T12:00:00`).toLocaleDateString()}<small>{item.time_slot}</small></td><td>{item.treatment}</td><td><a href={`tel:${item.phone}`}>{item.phone}</a>{item.email && <small><a href={`mailto:${item.email}`}>{item.email}</a></small>}</td><td>{item.notes || '—'}</td><td><select aria-label={`Appointment ${item.id} status`} value={item.status} disabled={busy} onChange={event => void updateRecord('appointment', item.id, event.target.value)}><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></td></tr>)}</tbody></table></div>}
      </section>
}      {section === 'messages' &&       <section className="admin-cases admin-inbox"><div className="admin-cases-heading"><div><span className="admin-kicker">02 / WEBSITE CONTACT FORM</span><h2>Messages <em>({stats?.messages.total ?? messages.length})</em></h2></div><button className="admin-refresh" disabled={busy} onClick={() => void loadDashboard()}>REFRESH ↻</button></div>
        {!messages.length ? <p className="admin-empty">No contact messages have been submitted yet.</p> : <div className="admin-table-wrap"><table className="admin-data-table"><thead><tr><th>From</th><th>Phone</th><th>Message</th><th>Received</th><th>Status</th></tr></thead><tbody>{messages.map(item => <tr key={item.id}><td><b>{item.name}</b><small>#{item.id}</small></td><td><a href={`tel:${item.phone}`}>{item.phone}</a></td><td className="admin-message-cell">{item.message}</td><td>{new Date(item.created_at).toLocaleString()}</td><td><select aria-label={`Message ${item.id} status`} value={item.status} disabled={busy} onChange={event => void updateRecord('message', item.id, event.target.value)}><option value="unread">Unread</option><option value="read">Read</option><option value="replied">Replied</option></select></td></tr>)}</tbody></table></div>}
      </section>
}      {section === 'previews' && <>       <section className="admin-form-wrap"><div><span className="admin-kicker">01 / HOMEPAGE COMPARISON</span><h2>Care topics,<br />managed here.</h2><p>This is a separate homepage section. Its tabs, photos, and care notes do not use the patient Before & After gallery.</p></div><form className="admin-case-form" onSubmit={addPreview}>
        <label>TOPIC LABEL<input name="label" maxLength={80} placeholder="e.g. SMILE TRANSFORMATION" required /></label>
        <label>PREVIEW TITLE<input name="title" maxLength={160} placeholder="e.g. A smile makeover starts with your goals." required /></label>
        <label className="admin-wide">DESCRIPTION<textarea name="description" maxLength={2000} rows={4} placeholder="Explain the care topic and what a patient can discuss with the clinic." required /></label>
        <label>BEFORE PHOTO<input type="file" name="beforeImage" accept="image/jpeg,image/png,image/webp" required /><small>JPEG, PNG, or WebP · up to 8 MB</small></label>
        <label>AFTER PHOTO<input type="file" name="afterImage" accept="image/jpeg,image/png,image/webp" required /><small>JPEG, PNG, or WebP · up to 8 MB</small></label>
        <label>CARE STEP 01<input name="stepOne" maxLength={180} placeholder="Share what you would like to change" required /></label>
        <label>CARE STEP 02<input name="stepTwo" maxLength={180} placeholder="Explore suitable treatment options" required /></label>
        <label className="admin-wide">CARE STEP 03<input name="stepThree" maxLength={180} placeholder="Agree on a personal plan" required /></label>
        <label className="admin-consent admin-wide"><input type="checkbox" name="usePermissionConfirmed" value="true" required /><span><b>Photo use permission confirmed *</b><small>Both photos are approved for public homepage use, including patient permission where applicable.</small></span></label>
        <label className="admin-consent admin-wide"><input type="checkbox" name="isActive" value="true" /><span><b>Show this preview on the homepage</b><small>Leave unchecked to keep it saved as a draft.</small></span></label>
        <button className="admin-submit admin-wide" disabled={busy}>{busy ? 'SAVING PREVIEW…' : 'SAVE HOMEPAGE PREVIEW ↗'}</button>
      </form></section>

      <section className="admin-cases"><div className="admin-cases-heading"><div><span className="admin-kicker">02 / HOMEPAGE PREVIEW CONTENT</span><h2>Care topics <em>({previews.length})</em></h2></div><button className="admin-refresh" disabled={busy} onClick={() => void loadPreviews()}>REFRESH ↻</button></div>
        {!previews.length ? <p className="admin-empty">No homepage previews yet. Add one above; previews are independent from patient gallery cases.</p> : <div className="admin-case-list">{previews.map(item => <article className="admin-case-row" key={item.id}><div><span>PREVIEW {String(item.id).padStart(3, '0')} · {item.is_active ? 'LIVE ON TREATMENT VIDEOS PAGE' : 'DRAFT'}</span><h3>{item.label}</h3><p>{item.title}</p></div><div><button className="admin-publish" disabled={busy} onClick={() => void changePreviewActive(item)}>{item.is_active ? 'HIDE' : 'SHOW'}</button><button className="admin-delete" disabled={busy} onClick={() => void deletePreview(item)}>DELETE</button></div></article>)}</div>}
      </section>
</>}
      {section === 'cases' && <>       <section className="admin-form-wrap"><div><span className="admin-kicker">03 / PATIENT GALLERY CASE</span><h2>{editingCaseId ? `Editing Case #${editingCaseId}` : 'Before, after,\nand the story.'}</h2><p>{editingCaseId ? 'Update details or replace photos for this gallery case.' : 'These are patient-consented cases for the separate public gallery.'}</p>{editingCaseId && <button type="button" onClick={cancelEditCase} className="admin-refresh" style={{ marginTop: '12px' }}>CANCEL EDIT ✕</button>}</div><form className="admin-case-form" onSubmit={saveCase}>
        <label>CASE TITLE<input name="title" value={caseTitle} onChange={e => setCaseTitle(e.target.value)} maxLength={160} placeholder="e.g. A more even smile" required /></label>
        <label>TREATMENT<input name="treatment" value={caseTreatment} onChange={e => setCaseTreatment(e.target.value)} maxLength={120} placeholder="e.g. Smile transformation" required /></label>
        <label className="admin-wide">SHORT STORY<textarea name="summary" value={caseSummary} onChange={e => setCaseSummary(e.target.value)} maxLength={2000} rows={4} placeholder="What care was provided? Keep the description clear and avoid identifying details." required /></label>
        <label>BEFORE PHOTO<input type="file" name="beforeImage" accept="image/jpeg,image/png,image/webp" required={!editingCaseId} /><small>JPEG, PNG, or WebP · up to 8 MB {editingCaseId && '(Leave empty to keep existing)'}</small></label>
        <label>AFTER PHOTO<input type="file" name="afterImage" accept="image/jpeg,image/png,image/webp" required={!editingCaseId} /><small>JPEG, PNG, or WebP · up to 8 MB {editingCaseId && '(Leave empty to keep existing)'}</small></label>
        <label className="admin-consent"><input type="checkbox" name="consentConfirmed" checked={caseConsent} onChange={e => setCaseConsent(e.target.checked)} value="true" required /><span><b>Patient permission confirmed *</b><small>I confirm the patient gave informed permission for these images to be stored and used in the gallery.</small></span></label>
        <label className="admin-consent"><input type="checkbox" name="published" checked={casePublished} onChange={e => setCasePublished(e.target.checked)} value="true" /><span><b>Publish now</b><small>Leave unchecked to save this case privately and publish it later.</small></span></label>
        <button className="admin-submit admin-wide" disabled={busy}>{busy ? (editingCaseId ? 'UPDATING CASE…' : 'SAVING CASE…') : (editingCaseId ? 'UPDATE CASE TO MYSQL ↗' : 'SAVE CASE TO MYSQL ↗')}</button>
      </form></section>

      <section className="admin-cases"><div className="admin-cases-heading"><div><span className="admin-kicker">03 / PATIENT BEFORE & AFTER GALLERY</span><h2>Saved cases <em>({cases.length})</em></h2></div><button className="admin-refresh" disabled={busy} onClick={() => void loadCases()}>REFRESH ↻</button></div>
        {!cases.length ? <p className="admin-empty">No cases yet. Add one above; new cases stay private until published.</p> : <div className="admin-case-list">{cases.map(item => <article className="admin-case-row" key={item.id}><div><span>CASE {String(item.id).padStart(3, '0')} · {item.published ? 'PUBLIC' : 'DRAFT'} · {item.consent_confirmed ? 'CONSENT CONFIRMED' : 'NO CONSENT'}</span><h3>{item.title}</h3><p>{item.treatment} · {new Date(item.created_at).toLocaleDateString()}</p></div><div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}><button className="admin-refresh" disabled={busy} onClick={() => startEditCase(item)}>EDIT</button><button className="admin-publish" disabled={busy || item.consent_confirmed !== 1} onClick={() => void changePublished(item)}>{item.published ? 'UNPUBLISH' : 'PUBLISH'}</button><button className="admin-delete" disabled={busy} onClick={() => void deleteCase(item)}>DELETE</button></div></article>)}</div>}
      </section>
</>}      <p className="admin-privacy">Keep patient details out of captions. Upload and publish identifiable photos only with the patient’s informed permission.</p>
    </section>}
  </main>;
}
