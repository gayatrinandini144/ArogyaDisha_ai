import { useEffect, useMemo, useState } from 'react';
import api, { errMsg } from '../api';
import { Details, SeverityPill } from '../components/ResultCard';

export default function Diseases() {
  const [list, setList] = useState(null);
  const [q, setQ] = useState('');
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      setError('');
      api.get('/diseases', { params: { q } }).then((r) => setList(r.data)).catch((e) => setError(errMsg(e)));
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    if (!detail) return undefined;
    const onKey = (e) => e.key === 'Escape' && setDetail(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detail]);

  const groups = useMemo(() => {
    const m = {};
    (list || []).slice().sort((a, b) => a.name.localeCompare(b.name)).forEach((d) => (m[d.name[0].toUpperCase()] ||= []).push(d));
    return Object.entries(m);
  }, [list]);

  const open = async (id) => {
    try { setDetail((await api.get(`/diseases/${id}`)).data); } catch (e) { setError(errMsg(e)); }
  };

  return (
    <section className="index">
      <h1>Conditions</h1>
      <p className="lead">Every condition Arogya Disha AI can recognise, with its care guide.</p>
      <div className="search">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search conditions" aria-label="Search conditions" />
      </div>
      {error && <div className="notice" role="alert"><p>{error}</p></div>}
      {list === null && !error && <p className="muted">Loading conditions…</p>}
      {list && list.length === 0 && <p className="muted">No condition called “{q}”. Check the spelling or try part of the name.</p>}

      {groups.map(([letter, items]) => (
        <div key={letter} className="letter-group">
          <h2>{letter}</h2>
          <ul>
            {items.map((d) => (
              <li key={d.id}>
                <button className="index-row" onClick={() => open(d.id)}>
                  <span className="index-name">{d.name}</span>
                  <span className="index-meta">{d.specialist}</span>
                  <SeverityPill level={d.severity} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {detail && (
        <div className="drawer-wrap" onClick={() => setDetail(null)}>
          <aside className="drawer" role="dialog" aria-modal="true" aria-label={detail.name} onClick={(e) => e.stopPropagation()}>
            <button className="btn ghost small close" autoFocus onClick={() => setDetail(null)}>Close</button>
            <h2>{detail.name}</h2>
            <SeverityPill level={detail.severity} />
            <p>{detail.description}</p>
            <Details key={detail.id} r={{ ...detail, tests: detail.tests || [] }} />
          </aside>
        </div>
      )}
    </section>
  );
}
