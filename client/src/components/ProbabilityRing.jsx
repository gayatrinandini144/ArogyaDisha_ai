import { useEffect, useState } from 'react';

export default function ProbabilityRing({ value, label = 'match' }) {
  const r = 54, c = 2 * Math.PI * r;
  const [shown, setShown] = useState(0);
  useEffect(() => { const t = setTimeout(() => setShown(value), 80); return () => clearTimeout(t); }, [value]);
  return (
    <div className="ring" role="img" aria-label={`${value} percent ${label}`}>
      <svg viewBox="0 0 132 132">
        <circle cx="66" cy="66" r={r} className="ring-track" />
        <circle cx="66" cy="66" r={r} className="ring-fill" strokeDasharray={c} strokeDashoffset={c * (1 - shown / 100)} transform="rotate(-90 66 66)" />
      </svg>
      <div className="ring-text"><strong>{value}%</strong><span>{label}</span></div>
    </div>
  );
}
