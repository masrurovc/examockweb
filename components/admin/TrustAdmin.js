'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminIcon } from './AdminIcons';
import { formatDateUz } from '../../lib/utils';

export default function TrustAdmin({ initialReviews, initialResults }) {
  const router = useRouter();
  const [reviews, setReviews] = useState(initialReviews);
  const [results, setResults] = useState(initialResults);
  useEffect(() => setReviews(initialReviews), [initialReviews]);
  useEffect(() => setResults(initialResults), [initialResults]);

  const [review, setReview] = useState({ author: '', role: '', school: '', text: '' });
  const [result, setResult] = useState({ title: '', school: '', heldOn: '', students: '', note: '' });
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState({});
  const [error, setError] = useState({});

  const addReview = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError((p) => ({ ...p, review: '' }));
    if (review.author.trim().length < 2 || review.text.trim().length < 10) {
      setError((p) => ({ ...p, review: 'Muallif ismini va fikr matnini kiriting.' }));
      return;
    }
    setBusy('review');
    try {
      const res = await fetch('/api/admin/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(review),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Fikr qo\'shilmadi.');
      setReviews((prev) => [data.review, ...prev]);
      setReview({ author: '', role: '', school: '', text: '' });
      setMsg((p) => ({ ...p, review: 'Fikr qo\'shildi va saytda ko\'rinadi.' }));
      router.refresh();
    } catch (err) {
      setError((p) => ({ ...p, review: err.message || 'Xatolik.' }));
    } finally {
      setBusy('');
    }
  };

  const toggleReview = async (r) => {
    setBusy(`r-${r.id}`);
    try {
      const res = await fetch(`/api/admin/reviews/${r.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ published: !r.published }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'O\'zgartirilmadi.');
      setReviews((prev) => prev.map((x) => (x.id === r.id ? data.review : x)));
      router.refresh();
    } catch (err) {
      setError((p) => ({ ...p, review: err.message || 'Xatolik.' }));
    } finally {
      setBusy('');
    }
  };

  const removeReview = async (r) => {
    if (!window.confirm('Bu fikr o\'chirilsinmi?')) return;
    setBusy(`r-${r.id}`);
    try {
      const res = await fetch(`/api/admin/reviews/${r.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('O\'chirilmadi.');
      setReviews((prev) => prev.filter((x) => x.id !== r.id));
      router.refresh();
    } catch (err) {
      setError((p) => ({ ...p, review: err.message || 'Xatolik.' }));
    } finally {
      setBusy('');
    }
  };

  const addResult = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError((p) => ({ ...p, result: '' }));
    if (result.title.trim().length < 3) {
      setError((p) => ({ ...p, result: 'Test nomini kiriting.' }));
      return;
    }
    setBusy('result');
    try {
      const res = await fetch('/api/admin/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Yozuv qo\'shilmadi.');
      setResults((prev) => [data.result, ...prev]);
      setResult({ title: '', school: '', heldOn: '', students: '', note: '' });
      setMsg((p) => ({ ...p, result: 'O\'tkazilgan test qo\'shildi va saytda ko\'rinadi.' }));
      router.refresh();
    } catch (err) {
      setError((p) => ({ ...p, result: err.message || 'Xatolik.' }));
    } finally {
      setBusy('');
    }
  };

  const toggleResult = async (r) => {
    setBusy(`res-${r.id}`);
    try {
      const res = await fetch(`/api/admin/results/${r.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ published: !r.published }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'O\'zgartirilmadi.');
      setResults((prev) => prev.map((x) => (x.id === r.id ? data.result : x)));
      router.refresh();
    } catch (err) {
      setError((p) => ({ ...p, result: err.message || 'Xatolik.' }));
    } finally {
      setBusy('');
    }
  };

  const removeResult = async (r) => {
    if (!window.confirm('Bu yozuv o\'chirilsinmi?')) return;
    setBusy(`res-${r.id}`);
    try {
      const res = await fetch(`/api/admin/results/${r.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('O\'chirilmadi.');
      setResults((prev) => prev.filter((x) => x.id !== r.id));
      router.refresh();
    } catch (err) {
      setError((p) => ({ ...p, result: err.message || 'Xatolik.' }));
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="trust-admin-grid">
      <section className="acard">
        <div className="acard-head">
          <div>
            <h2>Mijozlar fikri</h2>
            <p className="acard-sub">Faqat haqiqiy fikrlarni qo&apos;shing. Ro&apos;yxat bo&apos;sh bo&apos;lsa, saytda bu blok umuman chiqmaydi.</p>
          </div>
        </div>
        <form className="admin-form trust-form" onSubmit={addReview} noValidate>
          <div className="acc-grid">
            <div className="field">
              <label htmlFor="rv-author">Muallif (ism, familiya)</label>
              <input id="rv-author" type="text" value={review.author} onChange={(e) => setReview((p) => ({ ...p, author: e.target.value }))} maxLength={140} />
            </div>
            <div className="field">
              <label htmlFor="rv-role">Lavozimi</label>
              <input id="rv-role" type="text" value={review.role} onChange={(e) => setReview((p) => ({ ...p, role: e.target.value }))} maxLength={140} placeholder="Masalan: maktab direktori" />
            </div>
            <div className="field acc-full">
              <label htmlFor="rv-school">Maktab</label>
              <input id="rv-school" type="text" value={review.school} onChange={(e) => setReview((p) => ({ ...p, school: e.target.value }))} maxLength={180} />
            </div>
            <div className="field acc-full">
              <label htmlFor="rv-text">Fikr matni</label>
              <textarea id="rv-text" rows={3} value={review.text} onChange={(e) => setReview((p) => ({ ...p, text: e.target.value }))} maxLength={2400} />
            </div>
          </div>
          {error.review && <div className="admin-alert admin-alert--error" role="alert">{error.review}</div>}
          {msg.review && <div className="admin-alert admin-alert--ok" role="status">{msg.review}</div>}
          <div className="admin-form-actions">
            <button type="submit" className="btn btn-primary btn-sm" disabled={busy === 'review'}>{busy === 'review' ? 'Qo\'shilmoqda...' : 'Fikrni qo\'shish'}</button>
          </div>
        </form>

        <div className="trust-list">
          {reviews.length === 0 ? (
            <div className="asubempty">Hozircha fikr yo&apos;q.</div>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className={`trust-item${!r.published ? ' is-off' : ''}`}>
                <div className="trust-item-top">
                  <strong>{r.author}</strong>
                  <span className={`abadge ${r.published ? 'abadge--green' : 'abadge--muted'}`}>{r.published ? 'Saytda' : 'Yashirin'}</span>
                </div>
                <small>{[r.role, r.school].filter(Boolean).join(' · ') || 'Lavozim ko\'rsatilmagan'}</small>
                <p>&ldquo;{r.text}&rdquo;</p>
                <div className="trust-item-actions">
                  <button type="button" className="abtn-link" disabled={busy === `r-${r.id}`} onClick={() => toggleReview(r)}>
                    {r.published ? 'Yashirish' : 'Saytga chiqarish'}
                  </button>
                  <button type="button" className="abtn-link abtn-link--danger" disabled={busy === `r-${r.id}`} onClick={() => removeReview(r)}>
                    O&apos;chirish
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="acard">
        <div className="acard-head">
          <div>
            <h2>O&apos;tkazilgan testlar</h2>
            <p className="acard-sub">Faqat haqiqatan o&apos;tkazilgan testlarni kiriting. Bo&apos;sh bo&apos;lsa, saytda ko&apos;rinmaydi.</p>
          </div>
        </div>
        <form className="admin-form trust-form" onSubmit={addResult} noValidate>
          <div className="acc-grid">
            <div className="field acc-full">
              <label htmlFor="rs-title">Test nomi</label>
              <input id="rs-title" type="text" value={result.title} onChange={(e) => setResult((p) => ({ ...p, title: e.target.value }))} maxLength={200} placeholder="Masalan: 11-sinflar uchun DTM mock test" />
            </div>
            <div className="field">
              <label htmlFor="rs-school">Maktab</label>
              <input id="rs-school" type="text" value={result.school} onChange={(e) => setResult((p) => ({ ...p, school: e.target.value }))} maxLength={200} />
            </div>
            <div className="field">
              <label htmlFor="rs-date">O&apos;tkazilgan sana</label>
              <input id="rs-date" type="date" value={result.heldOn} onChange={(e) => setResult((p) => ({ ...p, heldOn: e.target.value }))} />
            </div>
            <div className="field">
              <label htmlFor="rs-students">O&apos;quvchilar soni</label>
              <input id="rs-students" type="number" min="1" max="100000" value={result.students} onChange={(e) => setResult((p) => ({ ...p, students: e.target.value }))} />
            </div>
            <div className="field acc-full">
              <label htmlFor="rs-note">Qisqa izoh</label>
              <textarea id="rs-note" rows={2} value={result.note} onChange={(e) => setResult((p) => ({ ...p, note: e.target.value }))} maxLength={1200} />
            </div>
          </div>
          {error.result && <div className="admin-alert admin-alert--error" role="alert">{error.result}</div>}
          {msg.result && <div className="admin-alert admin-alert--ok" role="status">{msg.result}</div>}
          <div className="admin-form-actions">
            <button type="submit" className="btn btn-primary btn-sm" disabled={busy === 'result'}>{busy === 'result' ? 'Qo\'shilmoqda...' : 'Testni qo\'shish'}</button>
          </div>
        </form>

        <div className="trust-list">
          {results.length === 0 ? (
            <div className="asubempty">Hozircha o&apos;tkazilgan test yozuvi yo&apos;q.</div>
          ) : (
            results.map((r) => (
              <div key={r.id} className={`trust-item${!r.published ? ' is-off' : ''}`}>
                <div className="trust-item-top">
                  <strong>{r.title}</strong>
                  <span className={`abadge ${r.published ? 'abadge--green' : 'abadge--muted'}`}>{r.published ? 'Saytda' : 'Yashirin'}</span>
                </div>
                <small>{[r.school, r.held_on ? formatDateUz(r.held_on) : '', r.students ? `${r.students} o'quvchi` : ''].filter(Boolean).join(' · ') || 'Tafsilot ko\'rsatilmagan'}</small>
                {r.note && <p>{r.note}</p>}
                <div className="trust-item-actions">
                  <button type="button" className="abtn-link" disabled={busy === `res-${r.id}`} onClick={() => toggleResult(r)}>
                    {r.published ? 'Yashirish' : 'Saytga chiqarish'}
                  </button>
                  <button type="button" className="abtn-link abtn-link--danger" disabled={busy === `res-${r.id}`} onClick={() => removeResult(r)}>
                    O&apos;chirish
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
