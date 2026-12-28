'use client';

import { useState } from 'react';

export default function PasswordForm() {
  const [form, setForm] = useState({ current: '', password: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  const set = (key, value) => {
    setForm((p) => ({ ...p, [key]: value }));
    setMsg(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setMsg(null);
    if (!form.current || !form.password || !form.confirm) {
      setMsg({ type: 'error', text: 'Barcha maydonlarni to\'ldiring.' });
      return;
    }
    if (form.password.length < 10) {
      setMsg({ type: 'error', text: 'Yangi parol kamida 10 belgidan iborat bo\'lsin.' });
      return;
    }
    if (form.password !== form.confirm) {
      setMsg({ type: 'error', text: 'Yangi parollar bir xil emas.' });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/admin/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Parolni almashtirib bo\'lmadi.');
      setForm({ current: '', password: '', confirm: '' });
      setMsg({ type: 'ok', text: 'Parol almashtirildi. Boshqa qurilmalardagi barcha sessiyalar yopildi.' });
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Xatolik yuz berdi.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="acard settings-card" onSubmit={submit} noValidate>
      <div className="acard-head">
        <div>
          <h2>Parolni almashtirish</h2>
          <p className="acard-sub">Parolni almashtirsangiz, boshqa qurilmalardagi kirishlar avtomatik yopiladi. Siz shu qurilmada kirgan holda qolasiz.</p>
        </div>
      </div>
      <div className="pass-grid">
        <div className="field">
          <label htmlFor="pw-current">Hozirgi parol</label>
          <input id="pw-current" type="password" autoComplete="current-password" value={form.current} onChange={(e) => set('current', e.target.value)} maxLength={200} />
        </div>
        <div className="field">
          <label htmlFor="pw-new">Yangi parol</label>
          <input id="pw-new" type="password" autoComplete="new-password" value={form.password} onChange={(e) => set('password', e.target.value)} placeholder="Kamida 10 belgi" maxLength={200} />
        </div>
        <div className="field">
          <label htmlFor="pw-confirm">Yangi parolni takrorlang</label>
          <input id="pw-confirm" type="password" autoComplete="new-password" value={form.confirm} onChange={(e) => set('confirm', e.target.value)} maxLength={200} />
        </div>
      </div>
      {msg && <div className={`admin-alert admin-alert--${msg.type === 'ok' ? 'ok' : 'error'}`} role="status">{msg.text}</div>}
      <div className="admin-form-actions">
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Almashtirilmoqda...' : 'Parolni almashtirish'}</button>
      </div>
    </form>
  );
}
