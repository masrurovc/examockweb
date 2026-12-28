'use client';

import { useMemo, useState } from 'react';

export default function I18nEditor({ groups, locales, initialOverrides }) {
  const [locale, setLocale] = useState('ru');
  const [overrides, setOverrides] = useState(initialOverrides || {});
  const [openGroups, setOpenGroups] = useState(() => ({ [groups[0]?.prefix || '']: true }));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const values = overrides[locale] || {};
  const idx = locales.findIndex((l) => l.code === locale);

  const defaults = useMemo(() => {
    const map = {};
    for (const g of groups) for (const k of g.keys) map[k.key] = k.values[idx] ?? k.values[0];
    return map;
  }, [groups, idx]);

  const getValue = (key) => (values[key] !== undefined ? values[key] : defaults[key] || '');

  const setValue = (key, value) => {
    setOverrides((prev) => ({ ...prev, [locale]: { ...(prev[locale] || {}), [key]: value } }));
    setMessage(null);
  };

  const toggleGroup = (prefix) => setOpenGroups((p) => ({ ...p, [prefix]: !p[prefix] }));

  const save = async () => {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    const sendingLocale = locale;
    try {
      const payload = {};
      for (const g of groups) for (const k of g.keys) payload[k.key] = getValue(k.key);
      const res = await fetch('/api/admin/i18n', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locale: sendingLocale, values: payload }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Saqlanmadi.');
      setOverrides(data.overrides || overrides);
      setMessage({ type: 'ok', text: `${sendingLocale.toUpperCase()} tili matnlari saqlandi va saytda yangilandi.` });
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Saqlashda xatolik yuz berdi.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="adm-locale-tabs" role="tablist" aria-label="Tilni tanlash">
        {locales.map((l) => (
          <button
            key={l.code}
            type="button"
            role="tab"
            aria-selected={locale === l.code}
            className={locale === l.code ? 'is-active' : ''}
            onClick={() => { setLocale(l.code); setMessage(null); }}
          >
            {l.label} <small>{l.short}</small>
          </button>
        ))}
      </div>

      <div className="adm-savebar">
        <div>
          {message ? (
            <span className={`save-state save-state--${message.type}`} role="status">{message.text}</span>
          ) : (
            <span className="save-state">
              {locale === 'uz' ? "O'zbekcha" : locale === 'ru' ? 'Русский' : 'English'} — {groups.reduce((n, g) => n + g.keys.length, 0)} ta yozuv. Tahrirlash tugagach saqlang.
            </span>
          )}
        </div>
        <button type="button" className="btn btn-primary" onClick={save} disabled={busy}>
          {busy ? 'Saqlanmoqda...' : `${locale.toUpperCase()} tilini saqlash`}
        </button>
      </div>

      <div className="acc-list">
        {groups.map((g) => {
          const isOpen = Boolean(openGroups[g.prefix]);
          return (
            <section key={g.prefix} className={`acard acc-card${isOpen ? ' is-open' : ''}`}>
              <button type="button" className="acc-head" onClick={() => toggleGroup(g.prefix)} aria-expanded={isOpen}>
                <span>
                  <strong>{g.label} <em className="acount">{g.keys.length}</em></strong>
                  <small>{g.keys[0]?.key} …</small>
                </span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {isOpen && (
                <div className="acc-body">
                  <div className="acc-grid">
                    {g.keys.map((k) => {
                      const val = getValue(k.key);
                      const long = val.length > 90 || k.key.includes('.s') && /privacy|\d/.test(k.key) || k.key.endsWith('_p') || k.key.endsWith('_lead') || k.key.endsWith('_text') || k.key.endsWith('_d');
                      const id = `i18n-${locale}-${k.key}`;
                      return (
                        <div key={k.key} className={`field${long ? ' acc-full' : ''}`}>
                          <label htmlFor={id}>{k.key} <small style={{ opacity: 0.6 }}>· {k.values[0].slice(0, 60)}</small></label>
                          {long ? (
                            <textarea id={id} rows={3} value={val} onChange={(e) => setValue(k.key, e.target.value)} />
                          ) : (
                            <input id={id} type="text" value={val} onChange={(e) => setValue(k.key, e.target.value)} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
