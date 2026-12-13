// A heart-monitor line that records the interview: tall beat = yes, small bump = no, flat = not sure.
const W = 560, BASE = 42;

function buildPath(answers) {
  const step = Math.min(38, (W - 60) / Math.max(answers.length, 1));
  let x = 24;
  let d = `M0 ${BASE} H${x}`;
  for (const a of answers) {
    if (a === 'yes') {
      d += ` H${x + step * 0.18} L${x + step * 0.36} ${BASE - 32} L${x + step * 0.54} ${BASE + 16} L${x + step * 0.68} ${BASE}`;
    } else if (a === 'no') {
      d += ` H${x + step * 0.4} L${x + step * 0.5} ${BASE - 7} L${x + step * 0.6} ${BASE}`;
    }
    x += step;
    d += ` H${x}`;
  }
  return { d: `${d} H${W}`, x };
}

export default function EcgTrace({ answers }) {
  const { d, x } = buildPath(answers);
  const yes = answers.filter((a) => a === 'yes').length;
  const no = answers.filter((a) => a === 'no').length;
  return (
    <figure className="ecg">
      <svg viewBox={`0 0 ${W} 72`} role="img" aria-label={`Answer record: ${yes} yes, ${no} no, ${answers.length - yes - no} not sure`} preserveAspectRatio="none">
        <path d={d} className="ecg-line" />
        <circle cx={x} cy={BASE} r="4.5" className="ecg-dot" />
      </svg>
      <figcaption>Tall beat: yes. Small bump: no. Flat: not sure.</figcaption>
    </figure>
  );
}
