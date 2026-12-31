'use client';

import { useState } from 'react';

type Props = { id: number; title: string; treatment: string; summary: string };

export default function GalleryCompare({ id, title, treatment, summary }: Props) {
  const [position, setPosition] = useState(50);
  return <article className="gallery-case" style={{ maxWidth: '960px', margin: '0 auto' }}>
    <div className="gallery-compare" style={{ '--position': `${position}%`, height: 'clamp(400px, 52vw, 640px)', position: 'relative', overflow: 'hidden', background: '#0b2822' } as React.CSSProperties}>
      <img className="gallery-after-image" src={`/api/gallery/${id}/after`} alt={`${title} after treatment`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center center' }} />
      <div className="gallery-before-layer" style={{ clipPath: `inset(0 ${100 - position}% 0 0)`, position: 'absolute', inset: 0, overflow: 'hidden' }}><img src={`/api/gallery/${id}/before`} alt={`${title} before treatment`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center center', filter: 'saturate(0.9)' }} /></div>
      <span className="gallery-label gallery-before-label" style={{ position: 'absolute', top: '16px', left: '16px', zIndex: 3, padding: '8px 12px', background: '#071c18d9', color: '#f2eee1', fontSize: '8px', letterSpacing: '1.4px', fontWeight: 700 }}>BEFORE</span>
      <span className="gallery-label gallery-after-label" style={{ position: 'absolute', top: '16px', right: '16px', zIndex: 3, padding: '8px 12px', background: '#071c18d9', color: '#f2eee1', fontSize: '8px', letterSpacing: '1.4px', fontWeight: 700 }}>AFTER</span>
      <span className="gallery-divider" aria-hidden="true" style={{ position: 'absolute', top: 0, bottom: 0, left: 'var(--position)', width: '2px', background: '#d2b271', zIndex: 4, display: 'grid', placeItems: 'center', pointerEvents: 'none' }}><i style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#102f28', border: '2px solid #d2b271', color: '#d2b271', display: 'grid', placeItems: 'center', fontSize: '12px', fontStyle: 'normal' }}>↔</i></span>
      <input type="range" min="5" max="95" value={position} onChange={event => setPosition(Number(event.target.value))} aria-label={`Compare before and after photos for ${title}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'ew-resize', zIndex: 5 }} />
    </div>
    <p className="gallery-case-summary" style={{ fontSize: '11px', lineHeight: '1.75', color: '#c4d0c5', margin: '14px 0 10px' }}>{summary}</p>
    <div className="gallery-case-foot" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '7px', letterSpacing: '1.2px', color: '#8fa094' }}><span>INDIVIDUAL RESULTS VARY</span><span>PHOTOS SHARED WITH PATIENT CONSENT</span></div>
  </article>;
}

