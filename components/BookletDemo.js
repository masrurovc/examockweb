'use client';

import { useState } from 'react';

const LETTERS = ['A', 'B', 'C', 'D'];
const OPTIONS = [
  { id: 'sovuq', label: 'sovuq' },
  { id: 'issiq', label: 'issiq' },
  { id: 'yorug', label: 'yorug\'' },
  { id: 'shoshqaloq', label: 'shoshqaloq' },
];
const CORRECT_ID = 'sovuq';

const INITIAL_A = ['issiq', 'sovuq', 'yorug', 'shoshqaloq'];
const INITIAL_B = ['yorug', 'shoshqaloq', 'issiq', 'sovuq'];

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function correctLetter(order) {
  return LETTERS[order.indexOf(CORRECT_ID)];
}

function Booklet({ label, order, variant }) {
  const answer = correctLetter(order);
  return (
    <div className={`booklet booklet--${variant}`}>
      <div className="booklet-head">
        <span className="booklet-student">{label}</span>
        <span className="booklet-sample">Namuna</span>
      </div>
      <div className="booklet-qnum">7-savol</div>
      <p className="booklet-question">Gapdagi tushirib qoldirilgan so&apos;zni toping.</p>
      <p className="booklet-sentence">
        Bugun havo juda <span aria-hidden="true">______</span>
        <span className="sr-only"> bo&apos;sh joy</span>.
      </p>
      <ul className="booklet-options">
        {order.map((id, idx) => {
          const opt = OPTIONS.find((o) => o.id === id);
          const isCorrect = id === CORRECT_ID;
          return (
            <li key={id} className={isCorrect ? 'is-correct' : undefined}>
              <span className="booklet-letter">{LETTERS[idx]}</span>
              <span className="booklet-opt-label">{opt.label}</span>
              {isCorrect && (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-label="To'g'ri javob">
                  <path d="m5 12.5 4.5 4.5L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </li>
          );
        })}
      </ul>
      <div className="booklet-answer">
        To&apos;g&apos;ri javob: <strong>{answer}</strong>
      </div>
    </div>
  );
}

export default function BookletDemo() {
  const [orders, setOrders] = useState({ a: INITIAL_A, b: INITIAL_B });
  const [round, setRound] = useState(0);

  const reshuffle = () => {
    let a = shuffle(OPTIONS.map((o) => o.id));
    let b = shuffle(OPTIONS.map((o) => o.id));
    let tries = 0;
    while (a.join('|') === b.join('|') && tries < 10) {
      b = shuffle(OPTIONS.map((o) => o.id));
      tries += 1;
    }
    setOrders({ a, b });
    setRound((r) => r + 1);
  };

  const answerA = correctLetter(orders.a);
  const answerB = correctLetter(orders.b);

  return (
    <div className="booklet-demo">
      <div className="booklet-stage" key={round}>
        <Booklet label="1-o'quvchi kitobi" order={orders.a} variant="a" />
        <Booklet label="2-o'quvchi kitobi" order={orders.b} variant="b" />
      </div>
      <div className="booklet-controls">
        <button type="button" className="btn btn-outline btn-sm" onClick={reshuffle}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 7h3.5c4.5 0 4.5 10 9 10H20M17 4l3 3-3 3M4 17h3.5c1.3 0 2.3-.9 3.2-2M17 20l3-3-3-3M13.3 9c.9-1.1 1.9-2 3.2-2H20" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Variantlarni qayta aralashtirish
        </button>
        <p className="booklet-live" aria-live="polite">
          Bir xil savol, lekin to&apos;g&apos;ri javob har xil: <strong>{answerA}</strong> va <strong>{answerB}</strong>.
        </p>
      </div>
    </div>
  );
}
