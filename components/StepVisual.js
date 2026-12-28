import { CheckIcon } from './PhoneIcon';

function ApplyVisual() {
  return (
    <div className="sv sv-apply" aria-hidden="true">
      <div className="sv-form">
        <div className="sv-form-top">
          <span className="sv-dot" />
          <span className="sv-form-title">Ariza</span>
        </div>
        <div className="sv-field">
          <span className="sv-label">Maktab</span>
          <span className="sv-input">Maktab nomi</span>
        </div>
        <div className="sv-field-row">
          <div className="sv-field">
            <span className="sv-label">Fanlar</span>
            <span className="sv-input">Kimyo</span>
          </div>
          <div className="sv-field">
            <span className="sv-label">Sinf</span>
            <span className="sv-input">11</span>
          </div>
        </div>
        <div className="sv-submit">
          <span>Arizani yuborish</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
            <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function BotVisual() {
  return (
    <div className="sv sv-bot" aria-hidden="true">
      <div className="sv-phone">
        <div className="sv-phone-bar">
          <span className="sv-phone-avatar">E</span>
          <div>
            <strong>ExaMock registratsiya</strong>
            <span>bot</span>
          </div>
        </div>
        <div className="sv-chat">
          <span className="sv-bubble sv-bubble--bot">Ism va maktabni yuboring.</span>
          <span className="sv-bubble sv-bubble--user">Ro&apos;yxatdan o&apos;tmoqchiman</span>
          <span className="sv-bubble sv-bubble--bot sv-bubble--ok">
            <CheckIcon size={11} strokeWidth={2.6} /> Qabul qilindi
          </span>
        </div>
        <div className="sv-phone-input">
          <span>Xabar yozing...</span>
          <i />
        </div>
      </div>
    </div>
  );
}

function ExamVisual() {
  return (
    <div className="sv sv-exam" aria-hidden="true">
      <div className="sv-booklet sv-booklet--back">
        <span className="sv-kitab-label">Savollar kitobi</span>
        <span className="sv-line" />
        <span className="sv-line sv-line--short" />
      </div>
      <div className="sv-answer-sheet">
        <span className="sv-answer-title">Javoblar varag&apos;i</span>
        <div className="sv-bubble-grid">
          {[0, 1, 2].map((row) => (
            <div key={row} className="sv-bubble-row">
              {['A', 'B', 'C', 'D'].map((l, i) => (
                <span key={l} className={`sv-mini-bubble${(row === 0 && i === 1) || (row === 1 && i === 2) || (row === 2 && i === 0) ? ' is-on' : ''}`}>
                  {l}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <span className="sv-pencil" />
    </div>
  );
}

function CheckVisual() {
  return (
    <div className="sv sv-check" aria-hidden="true">
      <div className="sv-check-sheet">
        {[
          { n: '07', state: 'ok' },
          { n: '08', state: 'ok' },
          { n: '09', state: 'fix' },
          { n: '10', state: 'ok' },
        ].map((row) => (
          <div key={row.n} className="sv-check-row">
            <span className="sv-check-num">{row.n}</span>
            <span className="sv-check-bar" />
            <span className={`sv-check-mark ${row.state === 'ok' ? 'is-ok' : 'is-fix'}`}>
              {row.state === 'ok' ? <CheckIcon size={12} strokeWidth={2.8} /> : '—'}
            </span>
          </div>
        ))}
      </div>
      <span className="sv-check-stamp">
        <CheckIcon size={13} strokeWidth={2.6} /> Tekshirildi
      </span>
    </div>
  );
}

function ResultVisual() {
  return (
    <div className="sv sv-result" aria-hidden="true">
      <div className="sv-result-phone">
        <div className="sv-phone-bar">
          <span className="sv-phone-avatar">E</span>
          <div>
            <strong>ExaMock registratsiya</strong>
            <span>bot</span>
          </div>
        </div>
        <div className="sv-chat">
          <span className="sv-bubble sv-bubble--bot">
            <strong>Natijangiz tayyor</strong>
            Fanlar bo&apos;yicha ball, maktab reytingi va savollar tahlili yuborildi.
          </span>
          <span className="sv-result-btn">Natijani ko&apos;rish</span>
        </div>
      </div>
    </div>
  );
}

export default function StepVisual({ type }) {
  switch (type) {
    case 'apply':
      return <ApplyVisual />;
    case 'bot':
      return <BotVisual />;
    case 'exam':
      return <ExamVisual />;
    case 'check':
      return <CheckVisual />;
    case 'result':
      return <ResultVisual />;
    default:
      return <ApplyVisual />;
  }
}
