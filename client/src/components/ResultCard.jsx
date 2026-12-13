import { useState } from 'react';

const SEV = [null, { t: 'Usually mild', c: 'sev-1' }, { t: 'Needs attention', c: 'sev-2' }, { t: 'Can be serious', c: 'sev-3' }];
const TABS = [['Treatment', 'treatment'], ['Medicines', 'medications'], ['Tests', 'tests'], ['Prevention', 'precautions'], ['Diet', 'diet']];

export function SeverityPill({ level }) {
  const s = SEV[level];
  return s ? <span className={`sev ${s.c}`}><i aria-hidden="true" />{s.t}</span> : null;
}

/** Tabbed care guide: treatment, medicines, tests, prevention, diet + when to see a doctor. */
export function Details({ r }) {
  const tabs = TABS.filter(([, k]) => r[k]?.length);
  const [active, setActive] = useState(0);
  const onKey = (e) => {
    if (e.key === 'ArrowRight') setActive((a) => (a + 1) % tabs.length);
    if (e.key === 'ArrowLeft') setActive((a) => (a - 1 + tabs.length) % tabs.length);
  };
  return (
    <div className="details">
      <div className="tabs" role="tablist" aria-label="Care guide" onKeyDown={onKey}>
        {tabs.map(([label], i) => (
          <button key={label} role="tab" id={`tab-${r.id}-${i}`} aria-selected={active === i} aria-controls={`panel-${r.id}-${i}`}
            tabIndex={active === i ? 0 : -1} className={`tab ${active === i ? 'on' : ''}`} onClick={() => setActive(i)}>{label}</button>
        ))}
      </div>
      {tabs.map(([label, k], i) => (
        <div key={label} role="tabpanel" id={`panel-${r.id}-${i}`} aria-labelledby={`tab-${r.id}-${i}`} hidden={active !== i} className="tabpanel">
          <h3 className="print-only">{label}</h3>
          <ul className="points">{r[k].map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      ))}
      <div className="callout">
        <strong>See a doctor if</strong>
        <p>{r.seeDoctor}</p>
      </div>
      <p className="muted small">Who to see: {r.specialist}</p>
    </div>
  );
}

/** One row in "Other possibilities": click to open the care guide. */
export default function ResultCard({ r }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="other">
      <button className="other-head" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="other-name">{r.name}<SeverityPill level={r.severity} /></span>
        <span className="bar" aria-hidden="true"><i style={{ width: `${Math.max(r.probability, 2)}%` }} /></span>
        <span className="pct">{r.probability}%</span>
      </button>
      {open && (
        <div className="other-body">
          <p>{r.description}</p>
          {r.matched?.length > 0 && <p className="muted small">Matches: {r.matched.join(', ')}.</p>}
          <Details r={r} />
        </div>
      )}
    </article>
  );
}
