import LogoMark from './LogoMark';

// Bosh sahifa hero qismidagi asosiy vizual: ExaMock xizmatining qisqa yo'li
// (ariza -> tayyorlov -> imtihon -> natija) va ikkita suzuvchi shisha kartochka.
const FLOW_ICONS = [
  // Ariza
  <svg key="apply" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20V3.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M14 3.5V8h4M10 12.5h5M10 16h3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>,
  // Tayyorlov
  <svg key="prep" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4.5 5.5c2.4-.8 5-.8 7.5.6 2.5-1.4 5.1-1.4 7.5-.6v12c-2.4-.8-5-.8-7.5.6-2.5-1.4-5.1-1.4-7.5-.6v-12Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M12 6.1v12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>,
  // Imtihon
  <svg key="exam" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 20V9.5l8-5 8 5V20" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M9.5 20v-6h5v6" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
  </svg>,
  // Natija
  <svg key="result" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 19V5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M5 19h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M8.5 15.5l3.2-3.6 2.6 2.2 4.2-5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>,
];

const BookIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 4.5h9.5A2.5 2.5 0 0 1 17 7v13H7.5A2.5 2.5 0 0 1 5 17.5v-13Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M17 7h2v13h-2M8.5 9h5M8.5 12.5h3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ChartIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 12V4.6M12 12l5.4 5.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="12" cy="12" r="1.6" fill="currentColor" />
  </svg>
);

export default function HeroShowcase({ labels }) {
  return (
    <div className="hero-stage">
      <span className="hero-stage-halo" aria-hidden="true" />

      <div className="hero-stage-card">
        <div className="hero-stage-head">
          <span className="hero-stage-logo">
            <LogoMark size={42} title="" />
          </span>
          <span className="hero-stage-title">
            <strong>ExaMock</strong>
            <small>{labels.stageKicker}</small>
          </span>
        </div>

        <ol className="hero-flow">
          {labels.flow.map((step, i) => (
            <li key={step.t} className="hero-flow-item" style={{ '--i': i }}>
              <span className="hero-flow-num">{String(i + 1).padStart(2, '0')}</span>
              <span className="hero-flow-icon" aria-hidden="true">
                {FLOW_ICONS[i]}
              </span>
              <span className="hero-flow-copy">
                <strong>{step.t}</strong>
                <small>{step.d}</small>
              </span>
            </li>
          ))}
        </ol>

        <div className="hero-stage-foot">
          <span className="hero-stage-badge">
            <i aria-hidden="true" />
            {labels.stageBadge}
          </span>
          <span className="hero-stage-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </div>
      </div>

      <div className="hero-stage-chips">
        <div className="hero-chip hero-chip--book">
          <span className="hero-chip-icon" aria-hidden="true">
            {BookIcon}
          </span>
          <span className="hero-chip-copy">
            <strong>{labels.bookT}</strong>
            <small>{labels.bookD}</small>
          </span>
        </div>
        <div className="hero-chip hero-chip--result">
          <span className="hero-chip-icon hero-chip-icon--warm" aria-hidden="true">
            {ChartIcon}
          </span>
          <span className="hero-chip-copy">
            <strong>{labels.resultT}</strong>
            <small>{labels.resultD}</small>
          </span>
        </div>
      </div>
    </div>
  );
}
