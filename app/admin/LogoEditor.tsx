'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import BrandLogoClient from '@/components/BrandLogoClient';
import { DEFAULT_SITE_BRANDING, type SiteBranding } from '@/lib/site-branding-types';

export default function LogoEditor() {
  const [branding, setBranding] = useState<SiteBranding>(DEFAULT_SITE_BRANDING);
  const [brandName, setBrandName] = useState('REGAL');
  const [brandTagline, setBrandTagline] = useState('DENTAL CLINIC');
  const [showText, setShowText] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadBranding() {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/admin/logo', { cache: 'no-store' });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not load branding settings.');
      const next: SiteBranding = data.branding ?? DEFAULT_SITE_BRANDING;
      setBranding(next);
      setBrandName(next.brandName);
      setBrandTagline(next.brandTagline);
      setShowText(next.showText);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load branding settings.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadBranding();
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function onFileChange(file: File | null) {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
    setNotice('');
    setError('');
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const form = new FormData();
      form.append('brandName', brandName.trim() || 'REGAL');
      form.append('brandTagline', brandTagline.trim());
      form.append('showText', showText ? 'true' : 'false');
      if (selectedFile) form.append('logo', selectedFile);

      const response = await fetch('/api/admin/logo', { method: 'POST', body: form });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not save the logo.');
      const next: SiteBranding = data.branding ?? DEFAULT_SITE_BRANDING;
      setBranding(next);
      setBrandName(next.brandName);
      setBrandTagline(next.brandTagline);
      setShowText(next.showText);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setSelectedFile(null);
      setPreviewUrl(null);
      setNotice('Site logo updated! Changes are now live across the header and footer.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not save the logo.');
    } finally {
      setBusy(false);
    }
  }

  async function resetLogo() {
    if (!window.confirm('Reset the logo back to the default Regal tooth icon?')) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/admin/logo', { method: 'DELETE' });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not reset the logo.');
      const next: SiteBranding = data.branding ?? DEFAULT_SITE_BRANDING;
      setBranding(next);
      setBrandName(next.brandName);
      setBrandTagline(next.brandTagline);
      setShowText(next.showText);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setSelectedFile(null);
      setPreviewUrl(null);
      setNotice('Reset to default logo and text.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not reset the logo.');
    } finally {
      setBusy(false);
    }
  }

  const livePreviewBranding: SiteBranding = {
    hasCustomLogo: Boolean(previewUrl || branding.logoUrl),
    logoUrl: previewUrl || branding.logoUrl,
    brandName: brandName || 'REGAL',
    brandTagline,
    showText,
    updatedAt: branding.updatedAt,
  };

  return (
    <main className="admin-page">
      <header className="admin-header">
        <BrandLogoClient href="/admin" ariaLabel="Admin dashboard" overrideBranding={branding} />
        <span>CLINIC ADMINISTRATION</span>
        <Link href="/">VIEW PUBLIC SITE ↗</Link>
      </header>

      <section className="admin-dashboard">
        <div className="admin-title">
          <div>
            <span className="admin-kicker">SITE BRANDING · HEADER & FOOTER</span>
            <h1>Site logo &<br /><em>branding.</em></h1>
          </div>
          <Link className="admin-logout" href="/admin">← DASHBOARD</Link>
        </div>

        <div className="admin-notices">
          {error && (
            <p className="admin-error" role="alert">
              {error}
              {error.includes('Sign in') && <> <Link href="/admin">Open staff sign in ↗</Link></>}
            </p>
          )}
          {notice && <p className="admin-success" role="status">{notice}</p>}
        </div>

        {loading ? (
          <p className="admin-empty">Loading branding settings…</p>
        ) : (
          <section className="admin-hero-editor">
            <div className="admin-hero-editor-intro">
              <span className="admin-kicker">LIVE PREVIEW</span>
              <h2>Update your<br />clinic <em>logo.</em></h2>
              <p>Upload a PNG, JPEG, or WebP logo (transparent PNG works best). Saved in MySQL so it stays across deployments and updates every header & footer automatically.</p>

              <div className="logo-preview-box">
                <span className="logo-preview-label">HEADER PREVIEW</span>
                <BrandLogoClient href="/admin/logo" overrideBranding={livePreviewBranding} />
              </div>
            </div>

            <form className="admin-case-form" onSubmit={save}>
              <label className="admin-wide">
                UPLOAD LOGO IMAGE (PNG, JPEG, OR WEBP · UP TO 4 MB)
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={event => onFileChange(event.target.files?.[0] ?? null)}
                  disabled={busy}
                />
                <small>Leave empty if you only want to update the brand text below.</small>
              </label>

              <label>
                BRAND NAME
                <input
                  value={brandName}
                  onChange={event => setBrandName(event.target.value)}
                  maxLength={80}
                  placeholder="REGAL"
                />
              </label>

              <label>
                TAGLINE
                <input
                  value={brandTagline}
                  onChange={event => setBrandTagline(event.target.value)}
                  maxLength={80}
                  placeholder="DENTAL CLINIC"
                />
              </label>

              <label className="admin-consent admin-wide">
                <input
                  type="checkbox"
                  checked={showText}
                  onChange={event => setShowText(event.target.checked)}
                />
                <span>
                  <b>Show brand text next to logo</b>
                  <small>Uncheck if your uploaded logo image already includes the clinic name.</small>
                </span>
              </label>

              <button className="admin-submit admin-wide" disabled={busy}>
                {busy ? 'SAVING LOGO…' : 'SAVE LOGO & BRANDING ↗'}
              </button>

              <button
                type="button"
                className="admin-refresh admin-wide"
                disabled={busy}
                onClick={() => void resetLogo()}
              >
                RESET TO DEFAULT TOOTH LOGO
              </button>
            </form>
          </section>
        )}
      </section>
    </main>
  );
}
