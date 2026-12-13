import { useEffect, useRef, useState } from 'react';
import api, { errMsg } from '../api';
import EcgTrace from '../components/EcgTrace';
import ProbabilityRing from '../components/ProbabilityRing';
import ResultCard, { Details, SeverityPill } from '../components/ResultCard';

// Rebuild the full answer set from the first symptom + the log (so Undo is trivial)
const derive = (start, log) => ({
  yes: [start, ...log.filter((l) => l.a === 'yes').map((l) => l.id)],
  no: log.filter((l) => l.a === 'no').map((l) => l.id),
  skip: log.filter((l) => l.a === 'skip').map((l) => l.id),
});

const CONFIDENCE = {
  high: 'Strong match',
  moderate: 'Likely match',
  low: 'Weak match. A doctor can confirm.',
};

export default function Consult() {
  const [symptoms, setSymptoms] = useState({ all: [], starters: [] });
  const [model, setModel] = useState(null);
  const [q, setQ] = useState('');
  const [start, setStart] = useState(null);
  const [log, setLog] = useState([]);
  const [question, setQuestion] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [addQ, setAddQ] = useState('');
  const headRef = useRef(null);

  const load = () => {
    setError('');
    api.get('/symptoms').then((r) => setSymptoms(r.data)).catch((e) => setError(errMsg(e)));
    api.get('/model').then((r) => setModel(r.data)).catch(() => {});
  };
  useEffect(load, []);
  useEffect(() => { if (result || question) headRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [result, question]);

  const label = (id) => symptoms.all.find((s) => s.id === id)?.label || id;

  const ask = async (s, l, finish = false) => {
    setBusy(true); setError('');
    try {
      const { data } = await api.post('/consult/next', { ...derive(s, l), finish });
      if (data.done) { setResult(data); setQuestion(null); } else { setQuestion(data.question); setResult(null); }
    } catch (e) { setError(errMsg(e)); } finally { setBusy(false); }
  };

  const begin = (id) => { setStart(id); setLog([]); setQ(''); ask(id, []); };
  const answer = (a) => { const next = [...log, { ...question, a }]; setLog(next); setQuestion(null); ask(start, next); };
  const undo = () => { const next = log.slice(0, -1); setLog(next); setResult(null); setQuestion(null); ask(start, next); };
  const known = () => { const a = derive(start, log); return new Set([...a.yes, ...a.no, ...a.skip]); };
  const addSymptom = (id) => {
    const next = [...log, { id, text: label(id), a: 'yes', added: true }];
    setLog(next); setQuestion(null); setResult(null); setAdding(false); setAddQ(''); ask(start, next);
  };
  const forgot = () => { setResult(null); setQuestion(null); setAdding(true); };
  const reset = () => { setStart(null); setLog([]); setQuestion(null); setResult(null); setQ(''); setError(''); setAdding(false); setAddQ(''); };

  const matches = q.trim()
    ? symptoms.all.filter((s) => s.label.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6)
    : [];

  const errorBox = error && (
    <div className="notice" role="alert">
      <p>{error}</p>
      <button className="btn small" onClick={start ? () => ask(start, log) : load}>Try again</button>
    </div>
  );

  /* ---------------- Start ---------------- */
  if (!start) {
    return (
      <section className="hero">
        <div className="hero-copy">
          <h1>What’s bothering you most?</h1>
          <p className="lead">Pick one symptom and I’ll ask a few short questions, then show the conditions that fit best, with treatment and prevention.</p>

          <div className="search">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search symptoms"
              placeholder={symptoms.all.length ? `Search ${symptoms.all.length} symptoms` : 'Search symptoms'}
              onKeyDown={(e) => { if (e.key === 'Enter' && matches[0]) begin(matches[0].id); }} />
            {q.trim() && (
              <ul className="suggest">
                {matches.map((s) => <li key={s.id}><button onClick={() => begin(s.id)}>{s.label}</button></li>)}
                {matches.length === 0 && <li className="empty">No symptom called “{q}”. Try a simpler word, like “pain” or “rash”.</li>}
              </ul>
            )}
          </div>

          <p className="small muted">Or start with a common one</p>
          <div className="chips">
            {symptoms.starters.map((s) => <button key={s.id} className="chip" onClick={() => begin(s.id)}>{s.label}</button>)}
          </div>
          {errorBox}
        </div>

        <ol className="steps">
          <li><strong>Pick a symptom</strong><span>Choose the one that bothers you most.</span></li>
          <li><strong>Answer short questions</strong><span>Yes, no or not sure. Most checkups take 8 to 10.</span></li>
          <li><strong>Read your results</strong><span>Likely conditions, treatment, medicines, tests and prevention.</span></li>
          {model && (
            <li className="fact">
              {model.rows
                ? `Learned from ${model.rows.toLocaleString()} patient records across ${model.diseases} conditions.`
                : `Covers ${model.diseases} conditions.`}
            </li>
          )}
        </ol>

        <svg className="hero-ecg" viewBox="0 0 1200 80" preserveAspectRatio="none" aria-hidden="true">
          <path pathLength="1" d="M0 52 H250 L262 52 L274 22 L290 72 L302 36 L312 52 H560 H690 L702 52 L714 18 L732 74 L744 34 L754 52 H1200" />
        </svg>
      </section>
    );
  }

  /* ---------------- Results ---------------- */
  if (result) {
    const top = result.results[0];
    return (
      <section className="report" ref={headRef}>
        {result.redFlags.map((m) => (
          <div key={m} className="urgent" role="alert">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3 2 21h20L12 3z" /><path d="M12 10v5M12 18v.5" /></svg>
            <div><strong>Get urgent care</strong><p>{m}</p></div>
          </div>
        ))}

        {top ? (
          <article className="lead-result">
            <div className="lead-head">
              <div>
                <p className="small muted">Most likely · {CONFIDENCE[result.confidence]}</p>
                <h1>{top.name}</h1>
                <SeverityPill level={top.severity} />
                <p className="lead-desc">{top.description}</p>
              </div>
              <ProbabilityRing value={top.probability} />
            </div>
            <div className="based">
              <span className="small muted">Based on what you told me</span>
              <div className="chips">{result.symptoms.map((s) => <span key={s} className="chip on static">{s}</span>)}</div>
            </div>
            <Details key={top.id} r={top} />
          </article>
        ) : <p className="lead">No clear match found. Please see a doctor.</p>}

        {result.results.length > 1 && (
          <>
            <h2>Other possibilities</h2>
            <div className="others">{result.results.slice(1).map((r) => <ResultCard key={r.id} r={r} />)}</div>
          </>
        )}

        <p className="disclaimer">{result.disclaimer}</p>
        <div className="actions">
          <button className="btn" onClick={reset}>Start a new checkup</button>
          <button className="btn ghost" onClick={forgot}>Add a symptom I forgot</button>
          <button className="btn ghost" onClick={undo}>Change my last answer</button>
          <button className="btn ghost" onClick={() => window.print()}>Print report</button>
        </div>
      </section>
    );
  }

  /* ---------------- Interview ---------------- */
  const { yes, no, skip } = derive(start, log);
  const beats = ['yes', ...log.map((l) => l.a)];
  const answered = log.length + 1;

  return (
    <section className="visit" ref={headRef}>
      <div className="visit-main">
        <div className="chart">
          <EcgTrace answers={beats} />
        </div>

        <p className="progress" aria-live="polite">{answered} answered. I’ll stop once I’m confident, usually after 8 to 10.</p>

        {question && !busy && (
          <div className="ask" key={question.id}>
            <p className="q">{question.text}</p>
            {question.safety && <p className="small muted">A quick safety check.</p>}
            <div className="answers">
              <button className="ans yes" onClick={() => answer('yes')}>Yes</button>
              <button className="ans" onClick={() => answer('no')}>No</button>
              <button className="ans soft" onClick={() => answer('skip')}>Not sure</button>
            </div>
          </div>
        )}
        {busy && <p className="q thinking" aria-live="polite">Thinking<span>.</span><span>.</span><span>.</span></p>}
        {!question && !busy && !error && adding && <p className="muted">Pick the symptom you forgot below, or choose Show results now.</p>}
        {errorBox}

        {adding && (
          <div className="addbox">
            <label>Which other symptom do you have?
              <input type="search" autoFocus value={addQ} onChange={(e) => setAddQ(e.target.value)} placeholder="Type to search, for example chest pain" />
            </label>
            <div className="chips">
              {symptoms.all
                .filter((x) => !known().has(x.id) && (!addQ.trim() || x.label.toLowerCase().includes(addQ.trim().toLowerCase())))
                .slice(0, 10)
                .map((x) => <button key={x.id} className="chip" onClick={() => addSymptom(x.id)}>{x.label}</button>)}
            </div>
          </div>
        )}

        <div className="tools">
          <button className="link-btn" disabled={busy} onClick={() => setAdding(!adding)}>{adding ? 'Close' : 'Add a symptom'}</button>
          <button className="link-btn" disabled={busy || log.length === 0} onClick={undo}>Undo last answer</button>
          <button className="link-btn" disabled={busy || log.length < 2} onClick={() => ask(start, log, true)}>Show results now</button>
          <button className="link-btn" onClick={reset}>Start over</button>
        </div>
      </div>

      <aside className="notes" aria-label="What you have told me">
        <h2>You’ve told me</h2>
        <div className="chips">{yes.map((id) => <span key={id} className="chip on static">{label(id)}</span>)}</div>
        <p className="small muted">{no.length} ruled out{skip.length ? `, ${skip.length} not sure` : ''}</p>
      </aside>
    </section>
  );
}
