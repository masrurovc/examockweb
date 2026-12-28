'use client';

import { useState } from 'react';
import Link from 'next/link';
import LogoMark from '../LogoMark';

export default function LoginForm({ setup }) {
  const [username, setUsername] = useState(setup ? 'admin' : '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError('');
    if (!username.trim() || !password) {
      setError('Login va parolni kiriting.');
      return;
    }
    if (setup && password !== confirm) {
      setError('Parollar bir xil emas.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(setup ? '/api/admin/auth/setup' : '/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(setup ? { username, password, confirm } : { username, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Kirib bo\'lmadi. Qayta urinib ko\'ring.');
        setBusy(false);
        return;
      }
      window.location.assign('/boshqaruv');
    } catch {
      setError('Server bilan aloqa yo\'q. Internetni tekshirib, qayta urinib ko\'ring.');
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <Link href="/" className="login-brand" aria-label="ExaMock bosh sahifasi">
          <span className="login-logo-tile">
            <LogoMark size={40} />
          </span>
          <span className="login-brand-word">ExaMock</span>
        </Link>
        <p className="login-kicker">Boshqaruv paneli</p>
        <h1>{setup ? 'Birinchi kirish' : 'Xush kelibsiz'}</h1>
        <p className="login-lead">
          {setup
            ? 'Administrator uchun login va parolni o\'rnating. Parol kodda saqlanmaydi — faqat siz bilasiz.'
            : 'Davom etish uchun login va parolingizni kiriting.'}
        </p>

        {setup && (
          <div className="login-note">
            Bu sahifa faqat bir marta — birinchi administrator yaratilguncha ishlaydi. Parol
            kamida 10 belgidan iborat bo&apos;lsin.
          </div>
        )}

        <form className="login-form" onSubmit={onSubmit} noValidate>
          <div className="field">
            <label htmlFor="lg-username">Login</label>
            <input
              id="lg-username"
              name="username"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck="false"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              maxLength={32}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="lg-password">Parol</label>
            <div className="login-pass">
              <input
                id="lg-password"
                name="password"
                type={show ? 'text' : 'password'}
                autoComplete={setup ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={setup ? 'Kamida 10 belgi' : 'Parolingiz'}
                maxLength={200}
                required
              />
              <button
                type="button"
                className="login-eye"
                onClick={() => setShow((v) => !v)}
                aria-label={show ? 'Parolni yashirish' : 'Parolni ko\'rsatish'}
              >
                {show ? (
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M3 3l18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 5.2A9.8 9.8 0 0 1 12 5c5.6 0 9.2 5 9.8 6.3.2.4.2.9 0 1.3-.4.9-1.6 2.5-3.2 3.9M6.4 6.7C4.2 8.2 2.8 10.3 2.2 11.3a1.4 1.4 0 0 0 0 1.4C2.9 14 6.4 19 12 19c1.1 0 2.1-.2 3.1-.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M2.2 11.3a1.4 1.4 0 0 1 0 1.4C2.9 14 6.4 19 12 19s9.1-5 9.8-6.3a1.4 1.4 0 0 0 0-1.4C21.1 10 17.6 5 12 5s-9.1 5-9.8 6.3Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7" />
                  </svg>
                )}
              </button>
            </div>
          </div>
          {setup && (
            <div className="field">
              <label htmlFor="lg-confirm">Parolni takrorlang</label>
              <input
                id="lg-confirm"
                name="confirm"
                type={show ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Parolni yana yozing"
                maxLength={200}
                required
              />
            </div>
          )}

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={busy}>
            {busy ? 'Tekshirilmoqda...' : setup ? 'Parolni o\'rnatish va kirish' : 'Kirish'}
          </button>
        </form>

        <div className="login-foot">
          <span>Faqat ExaMock egasi uchun.</span>
          <Link href="/">Saytga o&apos;tish</Link>
        </div>
      </div>
    </div>
  );
}
