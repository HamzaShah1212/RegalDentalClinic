'use client';

import { useState } from 'react';

type Props = { id: number; title: string; treatment: string; summary: string };

export default function GalleryCompare({ id, title, treatment, summary }: Props) {
  const [position, setPosition] = useState(50);
  return <article className="gallery-case" style={{ maxWidth: '920px', margin: '0 auto' }}>
    <div className="gallery-case-heading" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '16px', marginBottom: '14px' }}>
      <div>
        <span style={{ fontSize: '7px', letterSpacing: '1.3px', color: '#d1b170' }}>REGAL SMILE STORY</span>
        <h2 style={{ font: '600 20px var(--display)', letterSpacing: '-0.6px', margin: '5px 0 0', color: '#f3f0e6' }}>{title}</h2>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontSize: '7px', letterSpacing: '1.2px', color: '#8fa094', textTransform: 'uppercase' }}>Treatment:</span>
        <b style={{ fontSize: '8px', fontWeight: 600, color: '#ded3ad', border: '1px solid #4c6a57', padding: '6px 10px', background: '#0e2922' }}>{treatment}</b>
      </div>
    </div>
    <div className="gallery-compare" style={{ '--position': `${position}%`, height: 'clamp(280px, 36vw, 440px)', position: 'relative', overflow: 'hidden', background: '#17382f' } as React.CSSProperties}>
      <img className="gallery-after-image" src={`/api/gallery/${id}/after`} alt={`${title} after treatment`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 42%' }} />
      <div className="gallery-before-layer" style={{ clipPath: `inset(0 ${100 - position}% 0 0)`, position: 'absolute', inset: 0, overflow: 'hidden' }}><img src={`/api/gallery/${id}/before`} alt={`${title} before treatment`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 42%', filter: 'saturate(0.8)' }} /></div>
      <span className="gallery-label gallery-before-label" style={{ position: 'absolute', top: '14px', left: '14px', zIndex: 3, padding: '7px 10px', background: '#071c18d9', color: '#f2eee1', fontSize: '7px', letterSpacing: '1.4px' }}>BEFORE</span>
      <span className="gallery-label gallery-after-label" style={{ position: 'absolute', top: '14px', right: '14px', zIndex: 3, padding: '7px 10px', background: '#071c18d9', color: '#f2eee1', fontSize: '7px', letterSpacing: '1.4px' }}>AFTER</span>
      <span className="gallery-divider" aria-hidden="true" style={{ position: 'absolute', top: 0, bottom: 0, left: 'var(--position)', width: '2px', background: '#d2b271', zIndex: 4, display: 'grid', placeItems: 'center', pointerEvents: 'none' }}><i style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#102f28', border: '2px solid #d2b271', color: '#d2b271', display: 'grid', placeItems: 'center', fontSize: '11px', fontStyle: 'normal' }}>↔</i></span>
      <input type="range" min="5" max="95" value={position} onChange={event => setPosition(Number(event.target.value))} aria-label={`Compare before and after photos for ${title}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'ew-resize', zIndex: 5 }} />
    </div>
    <p className="gallery-case-summary" style={{ fontSize: '10px', lineHeight: '1.7', color: '#c4d0c5', margin: '12px 0 10px' }}>{summary}</p>
    <div className="gallery-case-foot" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '7px', letterSpacing: '1.2px', color: '#8fa094' }}><span>INDIVIDUAL RESULTS VARY</span><span>PHOTOS SHARED WITH PATIENT CONSENT</span></div>
  </article>;
}

