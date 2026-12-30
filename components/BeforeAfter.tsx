'use client';

import { useState } from 'react';

export type SmilePreview = {
  id: number;
  label: string;
  title: string;
  description: string;
  stepOne: string;
  stepTwo: string;
  stepThree: string;
  photoUrl?: string;
};

export default function BeforeAfter({ cases, databaseUnavailable = false, usingDefaults = false }: { cases: SmilePreview[]; databaseUnavailable?: boolean; usingDefaults?: boolean }) {
  const [position, setPosition] = useState(51);
  const [selectedId, setSelectedId] = useState<number | null>(cases[0]?.id ?? null);
  const selected = cases.find(item => item.id === selectedId) ?? cases[0];

  if (!selected) {
    return <div className="comparison-empty">
      <span>{databaseUnavailable ? 'DATABASE CONNECTION UNAVAILABLE' : 'HOMEPAGE PREVIEWS · MANAGED BY REGAL'}</span>
      <h3>{databaseUnavailable ? 'Photo previews could not load.' : 'Homepage previews are being prepared.'}</h3>
      <p>{databaseUnavailable ? 'Please check the MySQL connection and refresh this page.' : 'Add a homepage photo preview in the admin panel to show its topic, images, and care notes here.'}</p>
      <a href="/admin">OPEN HOMEPAGE PREVIEWS ↗</a>
    </div>;
  }

  const beforeSrc = selected.photoUrl || `/api/smile-previews/${selected.id}/before`;
  const afterSrc = selected.photoUrl || `/api/smile-previews/${selected.id}/after`;

  return <div className="comparison-shell">
    <div className="compare-tabs" role="tablist" aria-label="Choose a care topic">
      {cases.map(item => <button key={item.id} type="button" role="tab" aria-selected={selected.id === item.id} className={selected.id === item.id ? 'active' : ''} onClick={() => { setSelectedId(item.id); setPosition(51); }}>
        {item.label}<span>{selected.id === item.id ? '●' : '○'}</span>
      </button>)}
    </div>
    <div className="comparison-stage" aria-label={`Homepage photo preview: ${selected.title}`} style={{ '--position': `${position}%` } as React.CSSProperties}>
      <img className="comparison-photo comparison-photo-before" src={beforeSrc} alt={`Before treatment: ${selected.title}`} />
      <div className="comparison-photo-after" style={{ clipPath: `inset(0 0 0 ${position}%)` }}><img className="comparison-photo comparison-photo-polished" src={afterSrc} alt={`After treatment: ${selected.title}`} /></div>
      <span className="compare-label compare-before">BEFORE <i>·</i> PHOTO STUDY</span>
      <span className="compare-label compare-after">AFTER <i>·</i> PHOTO STUDY</span>
      <input className="compare-range" type="range" min="8" max="92" value={position} onChange={event => setPosition(Number(event.target.value))} aria-label={`Drag to compare photos for ${selected.title}`} />
    </div>
    <div className="comparison-caption"><span><b>Drag to compare.</b> Choose a topic above to explore a care conversation.</span><span>{usingDefaults ? 'DEFAULT PHOTO STUDY · ADD YOUR OWN IN ADMIN' : 'CLINIC PHOTO STUDY · ASK ABOUT YOUR OPTIONS'}</span></div>
    <div className="compare-details" role="tabpanel">
      <div><span>{selected.label}</span><h3>{selected.title}</h3><p>{selected.description}</p></div>
      <ol>
        <li><i>01</i>{selected.stepOne}</li>
        <li><i>02</i>{selected.stepTwo}</li>
        <li><i>03</i>{selected.stepThree}</li>
      </ol>
    </div>
  </div>;
}
