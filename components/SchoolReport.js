'use client';

import { useRef, useState } from 'react';

const TABS = [
  { id: 'student', label: 'O\'quvchi natijasi', short: 'Natija' },
  { id: 'rating', label: 'Maktab reytingi', short: 'Reyting' },
  { id: 'analysis', label: 'Savollar tahlili', short: 'Tahlil' },
];

function SampleBadge() {
  return <span className="sample-badge">Namuna</span>;
}

function StudentPanel() {
  return (
    <div className="report-panel" role="tabpanel" id="report-panel-student" aria-labelledby="report-tab-student">
      <div className="report-panel-head">
        <div>
          <span className="report-kicker">O&apos;quvchi natijasi</span>
          <h3>Fanlar bo&apos;yicha ball</h3>
        </div>
        <SampleBadge />
      </div>
      <div className="report-student-card">
        <div className="report-student-avatar">N</div>
        <div>
          <strong>Namuna o&apos;quvchi</strong>
          <span>11-sinf · Namuna ma&apos;lumot</span>
        </div>
        <div className="report-student-total">
          <strong>74%</strong>
          <span>umumiy</span>
        </div>
      </div>
      <ul className="report-bars">
        {[
          { name: 'Matematika', score: '32 / 40', value: 80 },
          { name: 'Ingliz tili', score: '26 / 40', value: 65 },
          { name: 'O\'zbek tili', score: '30 / 40', value: 75 },
        ].map((row) => (
          <li key={row.name}>
            <div className="report-bar-head">
              <span>{row.name}</span>
              <strong>{row.score}</strong>
            </div>
            <div className="report-bar-track">
              <span style={{ width: `${row.value}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="report-foot">O&apos;quvchi o&apos;z natijasini «ExaMock registratsiya» botidan ham oladi.</p>
    </div>
  );
}

function RatingPanel() {
  return (
    <div className="report-panel" role="tabpanel" id="report-panel-rating" aria-labelledby="report-tab-rating">
      <div className="report-panel-head">
        <div>
          <span className="report-kicker">Maktab reytingi</span>
          <h3>Sinflar kesimida ko&apos;rinish</h3>
        </div>
        <SampleBadge />
      </div>
      <div className="report-rating-top">
        <div>
          <span className="report-kicker">O&apos;rtacha o&apos;zlashtirish</span>
          <strong className="report-big">74%</strong>
        </div>
        <div className="report-rank">
          <span>Kuchli sinf</span>
          <strong>11-sinf</strong>
        </div>
      </div>
      <ul className="report-rank-list">
        {[
          { name: '11-sinf', value: 81, place: '1' },
          { name: '10-sinf', value: 73, place: '2' },
          { name: '9-sinf', value: 68, place: '3' },
        ].map((row) => (
          <li key={row.name}>
            <span className="report-place">{row.place}</span>
            <span className="report-rank-name">{row.name}</span>
            <span className="report-rank-track">
              <span style={{ width: `${row.value}%` }} />
            </span>
            <strong>{row.value}%</strong>
          </li>
        ))}
      </ul>
      <p className="report-foot">Maktab kuchli va kuchsiz tomonlarni bir qarashda ko&apos;radi.</p>
    </div>
  );
}

function AnalysisPanel() {
  return (
    <div className="report-panel" role="tabpanel" id="report-panel-analysis" aria-labelledby="report-tab-analysis">
      <div className="report-panel-head">
        <div>
          <span className="report-kicker">Savollar tahlili</span>
          <h3>Qayerda qiynalishdi?</h3>
        </div>
        <SampleBadge />
      </div>
      <div className="report-analysis-tiles">
        <div>
          <span>To&apos;g&apos;ri javoblar</span>
          <strong>72%</strong>
        </div>
        <div>
          <span>Eng qiyin savol</span>
          <strong>#14 <small>28%</small></strong>
        </div>
        <div>
          <span>Eng oson savol</span>
          <strong>#3 <small>91%</small></strong>
        </div>
      </div>
      <ul className="report-topic-list">
        {[
          { name: 'Algebra', value: 78 },
          { name: 'Geometriya', value: 61 },
          { name: 'Grammatika', value: 69 },
          { name: 'O\'qib tushunish', value: 74 },
        ].map((row) => (
          <li key={row.name}>
            <span>{row.name}</span>
            <span className="report-topic-track">
              <span style={{ width: `${row.value}%` }} />
            </span>
            <strong>{row.value}%</strong>
          </li>
        ))}
      </ul>
      <p className="report-foot">Mavzular kesimida tahlil — o&apos;qituvchiga keyingi darslarni rejalashtirish uchun.</p>
    </div>
  );
}

export default function SchoolReport() {
  const [active, setActive] = useState('student');
  const tabRefs = useRef({});

  const onKeyDown = (e, idx) => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    let next = idx;
    if (e.key === 'ArrowRight') next = (idx + 1) % TABS.length;
    if (e.key === 'ArrowLeft') next = (idx - 1 + TABS.length) % TABS.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = TABS.length - 1;
    setActive(TABS[next].id);
    tabRefs.current[TABS[next].id]?.focus();
  };

  return (
    <div className="report-doc">
      <div className="report-doc-head">
        <div className="report-doc-title">
          <span className="report-doc-mark">E</span>
          <div>
            <strong>Maktab hisoboti</strong>
            <span>Mock imtihon natijalari · Namuna</span>
          </div>
        </div>
        <span className="report-doc-stamp">NAMUNA</span>
      </div>
      <div className="report-tabs" role="tablist" aria-label="Hisobot bo'limlari">
        {TABS.map((tab, idx) => (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[tab.id] = el;
            }}
            type="button"
            role="tab"
            id={`report-tab-${tab.id}`}
            aria-selected={active === tab.id}
            aria-controls={`report-panel-${tab.id}`}
            tabIndex={active === tab.id ? 0 : -1}
            className={active === tab.id ? 'is-active' : undefined}
            onClick={() => setActive(tab.id)}
            onKeyDown={(e) => onKeyDown(e, idx)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {active === 'student' && <StudentPanel />}
      {active === 'rating' && <RatingPanel />}
      {active === 'analysis' && <AnalysisPanel />}
    </div>
  );
}
