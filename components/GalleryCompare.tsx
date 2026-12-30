'use client';

import { useState } from 'react';

type Props = { id: number; title: string; treatment: string; summary: string };

export default function GalleryCompare({ id, title, treatment, summary }: Props) {
  const [position, setPosition] = useState(50);
  return <article className="gallery-case">
    <div className="gallery-case-heading"><div><span>REGAL SMILE STORY</span><h2>{title}</h2></div><b>{treatment}</b></div>
    <div className="gallery-compare" style={{ '--position': `${position}%` } as React.CSSProperties}>
      <img className="gallery-after-image" src={`/api/gallery/${id}/after`} alt={`${title} after treatment`} />
      <div className="gallery-before-layer" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}><img src={`/api/gallery/${id}/before`} alt={`${title} before treatment`} /></div>
      <span className="gallery-label gallery-before-label">BEFORE</span><span className="gallery-label gallery-after-label">AFTER</span>
      <span className="gallery-divider" aria-hidden="true"><i>↔</i></span>
      <input type="range" min="5" max="95" value={position} onChange={event => setPosition(Number(event.target.value))} aria-label={`Compare before and after photos for ${title}`} />
    </div>
    <p className="gallery-case-summary">{summary}</p>
    <div className="gallery-case-foot"><span>INDIVIDUAL RESULTS VARY</span><span>PHOTOS SHARED WITH PATIENT CONSENT</span></div>
  </article>;
}
