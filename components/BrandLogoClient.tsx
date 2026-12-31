'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { DEFAULT_SITE_BRANDING, type SiteBranding } from '@/lib/site-branding-types';

function DefaultToothIcon() {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path
        d="M20 34C17 28 8 23 8 15.5 8 10.8 11.1 8 15.3 8c2.4 0 4 1.1 4.7 3 1-2 2.8-3 5-3 4.1 0 7 2.9 7 7.2 0 6.8-8.8 13.4-12 18.8Z"
        stroke="currentColor"
        strokeWidth="1.65"
      />
      <path
        d="M13 19c3 2 6 2.5 9 .5 2-1.4 3.4-2.1 5.2-1.6"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function BrandLogoClient({
  href = '/',
  ariaLabel = 'Regal Dental Clinic home',
  overrideBranding,
}: {
  href?: string;
  ariaLabel?: string;
  overrideBranding?: SiteBranding;
}) {
  const [branding, setBranding] = useState<SiteBranding>(overrideBranding ?? DEFAULT_SITE_BRANDING);

  useEffect(() => {
    if (overrideBranding) {
      setBranding(overrideBranding);
      return;
    }
    let active = true;
    fetch('/api/site-logo?meta=1', { cache: 'no-store' })
      .then(response => (response.ok ? response.json() : null))
      .then((data: SiteBranding | null) => {
        if (active && data) setBranding(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [overrideBranding]);

  return (
    <Link className="brand" href={href} aria-label={ariaLabel}>
      {branding.logoUrl ? (
        <span className={branding.showText ? 'brand-symbol brand-symbol-custom' : 'brand-symbol brand-symbol-full'}>
          <img
            src={branding.logoUrl}
            alt={branding.brandName || 'Clinic logo'}
            className="brand-logo-img"
            style={{
              display: 'block',
              height: branding.showText ? '74px' : '82px',
              width: 'auto',
              maxWidth: '280px',
              objectFit: 'contain',
            }}
          />
        </span>
      ) : (
        <span className="brand-symbol">
          <DefaultToothIcon />
        </span>
      )}
      {branding.showText && (
        <span className="brand-copy">
          <b>{branding.brandName || 'REGAL'}</b>
          {branding.brandTagline ? <small>{branding.brandTagline}</small> : null}
        </span>
      )}
    </Link>
  );
}
