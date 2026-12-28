'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminIcon } from './AdminIcons';

const STATUSES = ['Rejalashtirilmoqda', "Ro'yxat ochiq", 'Yakunlangan'];
const LOCALE_TABS = [
  { code: 'uz', label: "O'zbekcha", short: 'UZ' },
  { code: 'ru', label: 'Русский', short: 'RU' },
  { code: 'en', label: 'English', short: 'EN' },
];
const EMPTY_TEXT = { title: '', subtitle: '', location: '', description: '', sponsorNote: '' };

function pickText(src) {
  const out = { ...EMPTY_TEXT };
  for (const key of Object.keys(EMPTY_TEXT)) out[key] = typeof src?.[key] === 'string' ? src[key] : '';
  return out;
}

export default function TournamentAdmin({ initial }) {
  const router = useRouter();
  const [locale, setLocale] = useState('uz');
  const [form, setForm] = useState({
    title: initial.title || '',
    subtitle: initial.subtitle || '',
    date: initial.date || '',
    deadline: initial.deadline || '',
    location: initial.location || '',
    status: initial.status || STATUSES[0],
    description: initial.description || '',
    sponsorNote: initial.sponsorNote || '',
    sponsors: (initial.sponsors || []).map((s, i) => ({ ...s, _key: s._key || `s-${i}` })),
    i18n: {
      ru: pickText(initial.i18n?.ru),
      en: pickText(initial.i18n?.en),
    },
  });
  const [busy, setBusy] = useState(false);
  const [uploadingIdx, setUploadingIdx] = useState(null);
  const [msg, setMsg] = useState(null);

  const val = (key) => (locale === 'uz' ? form[key] : form.i18n[locale]?.[key] || '');

  const set = (key, value) => {
    if (locale === 'uz') setForm((p) => ({ ...p, [key]: value }));
    else setForm((p) => ({ ...p, i18n: { ...p.i18n, [locale]: { ...p.i18n[locale], [key]: value } } }));
    setMsg(null);
  };

  const setCommon = (key, value) => {
    setForm((p) => ({ ...p, [key]: value }));
    setMsg(null);
  };

  const setSponsor = (idx, patch) => {
    setForm((p) => ({ ...p, sponsors: p.sponsors.map((s, i) => (i === idx ? { ...s, ...patch } : s)) }));
    setMsg(null);
  };

  const addSponsor = () => {
    setForm((p) => ({ ...p, sponsors: [...p.sponsors, { _key: `new-${Date.now()}`, name: '', logo: '' }] }));
    setMsg(null);
  };

  const removeSponsor = (idx) => {
    setForm((p) => ({ ...p, sponsors: p.sponsors.filter((_, i) => i !== idx) }));
    setMsg(null);
  };

  const uploadLogo = async (idx, file) => {
    if (!file) return;
    setUploadingIdx(idx);
    setMsg(null);
    try {
      if (file.size > 8 * 1024 * 1024) throw new Error('Logo hajmi 8 MB dan oshmasligi kerak.');
      const fd = new FormData();
      fd.append('file', file);
      fd.append('kind', 'sponsor');
      const res = await fetch('/api/admin/media', { method: 'POST', body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Logoni yuklab bo\'lmadi.');
      setSponsor(idx, { logo: data.url });
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Logoni yuklab bo\'lmadi.' });
    } finally {
      setUploadingIdx(null);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setMsg(null);
    try {
      const payload = {
        title: form.title,
        subtitle: form.subtitle,
        date: form.date,
        deadline: form.deadline,
        location: form.location,
        status: form.status,
        description: form.description,
        sponsorNote: form.sponsorNote,
        sponsors: form.sponsors
          .filter((s) => s.logo || s.name.trim())
          .map(({ name, logo }) => ({ name, logo })),
        i18n: { ru: pickText(form.i18n.ru), en: pickText(form.i18n.en) },
      };
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: 'tournament', value: payload }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Saqlanmadi.');
      setForm((p) => ({
        ...p,
        ...data.value,
        sponsors: (data.value.sponsors || []).map((s, i) => ({ ...s, _key: `s-${i}` })),
        i18n: { ru: pickText(data.value.i18n?.ru), en: pickText(data.value.i18n?.en) },
      }));
      setMsg({ type: 'ok', text: 'Turnir ma\'lumotlari saqlandi va saytda yangilandi.' });
      router.refresh();
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Saqlashda xatolik.' });
    } finally {
      setBusy(false);
    }
  };

  const uzTitle = form.title;
  const uzSubtitle = form.subtitle;
  const uzLocation = form.location;
  const uzDescription = form.description;
  const uzSponsorNote = form.sponsorNote;
  const locLabel = locale === 'ru' ? 'Ruscha' : locale === 'en' ? 'Inglizcha' : '';

  return (
    <form className="admin-form tournament-form" onSubmit={save} noValidate>
      <div className="adm-locale-tabs" role="tablist" aria-label="Tilni tanlash">
        {LOCALE_TABS.map((l) => (
          <button
            key={l.code}
            type="button"
            role="tab"
            aria-selected={locale === l.code}
            className={locale === l.code ? 'is-active' : ''}
            onClick={() => { setLocale(l.code); setMsg(null); }}
          >
            {l.label} <small>{l.short}</small>
          </button>
        ))}
      </div>

      {locale !== 'uz' && (
        <div className="admin-alert admin-alert--ok" role="note" style={{ marginBottom: 14 }}>
          {locLabel} matn. Maydonlarni bo&apos;sh qoldirsangiz, saytda standart tarjima ko&apos;rinadi. Sana, ariza muddati, holat va homiylar barcha tillar uchun umumiydir.
        </div>
      )}

      <section className="acard">
        <div className="acard-head">
          <div>
            <h2>Asosiy ma&apos;lumotlar{locale !== 'uz' ? ` (${locale.toUpperCase()})` : ''}</h2>
            <p className="acard-sub">Bosh sahifadagi qisqa ko&apos;rinish va turnir sahifasida chiqadi.</p>
          </div>
        </div>
        <div className="acc-grid">
          <div className="field acc-full">
            <label htmlFor="tr-title">Turnir nomi{locale !== 'uz' ? ` (${locale.toUpperCase()})` : ''}</label>
            <input
              id="tr-title"
              type="text"
              value={val('title')}
              onChange={(e) => set('title', e.target.value)}
              maxLength={220}
              required={locale === 'uz'}
              placeholder={locale === 'uz' ? undefined : uzTitle}
            />
          </div>
          <div className="field acc-full">
            <label htmlFor="tr-subtitle">Qisqa shior / subtitle{locale !== 'uz' ? ` (${locale.toUpperCase()})` : ''}</label>
            <input
              id="tr-subtitle"
              type="text"
              value={val('subtitle')}
              onChange={(e) => set('subtitle', e.target.value)}
              maxLength={300}
              placeholder={locale === 'uz' ? undefined : uzSubtitle}
            />
          </div>
          {locale === 'uz' && (
            <>
              <div className="field">
                <label htmlFor="tr-status">Holat</label>
                <div className="select-wrap">
                  <select id="tr-status" value={form.status} onChange={(e) => setCommon('status', e.target.value)}>
                    {[...new Set([...STATUSES, form.status].filter(Boolean))].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <p className="field-hint">Holat saytda 3 tilda avtomatik ko&apos;rsatiladi.</p>
              </div>
              <div className="field">
                <label htmlFor="tr-date">Turnir sanasi</label>
                <input id="tr-date" type="date" value={form.date} onChange={(e) => setCommon('date', e.target.value)} />
                <p className="field-hint">Bo&apos;sh qoldirsangiz, saytda «Sana tez orada e&apos;lon qilinadi» chiqadi.</p>
              </div>
              <div className="field">
                <label htmlFor="tr-deadline">Ariza muddati</label>
                <input id="tr-deadline" type="date" value={form.deadline} onChange={(e) => setCommon('deadline', e.target.value)} />
                <p className="field-hint">Bo&apos;sh qoldirsangiz, «Ariza muddati tez orada e&apos;lon qilinadi» chiqadi.</p>
              </div>
            </>
          )}
          <div className="field acc-full">
            <label htmlFor="tr-location">Joy{locale !== 'uz' ? ` (${locale.toUpperCase()})` : ''}</label>
            <input
              id="tr-location"
              type="text"
              value={val('location')}
              onChange={(e) => set('location', e.target.value)}
              maxLength={200}
              placeholder={locale === 'uz' ? 'Qashqadaryo viloyati, Qarshi shahri' : uzLocation}
            />
          </div>
          <div className="field acc-full">
            <label htmlFor="tr-desc">Tavsif{locale !== 'uz' ? ` (${locale.toUpperCase()})` : ''}</label>
            <textarea
              id="tr-desc"
              rows={7}
              value={val('description')}
              onChange={(e) => set('description', e.target.value)}
              maxLength={6000}
              placeholder={locale === 'uz' ? undefined : uzDescription}
            />
            <p className="field-hint">Bo&apos;sh qator matnni yangi xatboshiga ajratadi.</p>
          </div>
          <div className="field acc-full">
            <label htmlFor="tr-sponsor-note">Homiylik chaqiruvi matni{locale !== 'uz' ? ` (${locale.toUpperCase()})` : ''}</label>
            <textarea
              id="tr-sponsor-note"
              rows={2}
              value={val('sponsorNote')}
              onChange={(e) => set('sponsorNote', e.target.value)}
              maxLength={600}
              placeholder={locale === 'uz' ? undefined : uzSponsorNote}
            />
          </div>
        </div>
      </section>

      {locale === 'uz' && (
        <section className="acard">
          <div className="acard-head">
            <div>
              <h2>Homiylar</h2>
              <p className="acard-sub">Faqat haqiqiy homiylar logotipini yuklang. Ro&apos;yxat bo&apos;sh bo&apos;lsa, saytda homiylar bo&apos;limi chiqmaydi.</p>
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={addSponsor}>
              <AdminIcon name="plus" size={15} /> Homiy qo&apos;shish
            </button>
          </div>

          {form.sponsors.length === 0 ? (
            <div className="asubempty">Hozircha homiy qo&apos;shilmagan. Homiylar bo&apos;limi saytda ko&apos;rinmaydi.</div>
          ) : (
            <div className="sponsor-list">
              {form.sponsors.map((s, idx) => (
                <div key={s._key} className="sponsor-row">
                  <div className="sponsor-logo-box">
                    {s.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={s.logo} alt="" />
                    ) : (
                      <span>Logo yo&apos;q</span>
                    )}
                  </div>
                  <div className="field">
                    <label htmlFor={`sp-name-${idx}`}>Homiy nomi</label>
                    <input id={`sp-name-${idx}`} type="text" value={s.name} onChange={(e) => setSponsor(idx, { name: e.target.value })} maxLength={160} placeholder="Masalan: «Nomi» MChJ" />
                    <div className="sponsor-actions">
                      <label className="btn btn-outline btn-sm" htmlFor={`sp-logo-${idx}`}>
                        {uploadingIdx === idx ? 'Yuklanmoqda...' : s.logo ? 'Logoni almashtirish' : 'Logo yuklash'}
                      </label>
                      <input
                        id={`sp-logo-${idx}`}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        className="sr-only"
                        disabled={uploadingIdx === idx}
                        onChange={(e) => {
                          uploadLogo(idx, e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                      <button type="button" className="abtn-link abtn-link--danger" onClick={() => removeSponsor(idx)}>
                        O&apos;chirish
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {msg && <div className={`admin-alert admin-alert--${msg.type === 'ok' ? 'ok' : 'error'}`} role="status">{msg.text}</div>}

      <div className="admin-form-actions">
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Saqlanmoqda...' : 'Barcha tillardagi turnir sozlamalarini saqlash'}</button>
      </div>
    </form>
  );
}
