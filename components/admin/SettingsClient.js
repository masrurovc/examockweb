'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SEO_PAGES, PRICING_FALLBACK } from '../../lib/defaults';
import { AdminIcon } from './AdminIcons';

export default function SettingsClient({ initialContact, initialPricing, initialSeo, initialTelegram, emailReady }) {
  const router = useRouter();
  const [contact, setContact] = useState(initialContact);
  const [pricing, setPricing] = useState(initialPricing);
  const [seo, setSeo] = useState(initialSeo);
  const [seoPage, setSeoPage] = useState('home');
  const [seoLocale, setSeoLocale] = useState('uz');
  const [telegram, setTelegram] = useState({ botToken: '', chatId: initialTelegram.chatId || '' });
  const [tokenSet, setTokenSet] = useState(Boolean(initialTelegram.tokenSet));
  const [busy, setBusy] = useState({});
  const [msg, setMsg] = useState({});
  const [seoUploading, setSeoUploading] = useState(false);

  const saveSetting = async (key, value) => {
    setBusy((b) => ({ ...b, [key]: true }));
    setMsg((m) => ({ ...m, [key]: null }));
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Saqlanmadi.');
      setMsg((m) => ({ ...m, [key]: { type: 'ok', text: 'Saqlandi va saytda yangilandi.' } }));
      router.refresh();
      return data.value;
    } catch (err) {
      setMsg((m) => ({ ...m, [key]: { type: 'error', text: err.message || 'Saqlashda xatolik.' } }));
      return null;
    } finally {
      setBusy((b) => ({ ...b, [key]: false }));
    }
  };

  const saveContact = async (e) => {
    e.preventDefault();
    const value = await saveSetting('contact', contact);
    if (value) setContact(value);
  };
  const savePricing = async (e) => {
    e.preventDefault();
    const value = await saveSetting('pricing', pricing);
    if (value) setPricing(value);
  };
  const saveSeo = async (e) => {
    e.preventDefault();
    const value = await saveSetting('seo', seo);
    if (value) setSeo(value);
  };
  const saveTelegram = async (e, override) => {
    e?.preventDefault();
    const payload = { chatId: telegram.chatId };
    const token = override?.botToken !== undefined ? override.botToken : telegram.botToken.trim();
    if (token !== '') payload.botToken = token;
    const value = await saveSetting('telegram', payload);
    if (value) {
      setTokenSet(Boolean(value.tokenSet));
      setTelegram((p) => ({ ...p, botToken: '' }));
      if (override?.message) setMsg((m) => ({ ...m, telegram: { type: 'ok', text: override.message } }));
    }
  };
  const testTelegram = async () => {
    setBusy((b) => ({ ...b, telegram: true }));
    setMsg((m) => ({ ...m, telegram: null }));
    try {
      const res = await fetch('/api/admin/telegram/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...(telegram.botToken.trim() ? { botToken: telegram.botToken.trim() } : {}), chatId: telegram.chatId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Sinov xabari yuborilmadi.');
      setMsg((m) => ({ ...m, telegram: { type: 'ok', text: 'Sinov xabari yuborildi. Telegram&apos;ni tekshiring.' } }));
    } catch (err) {
      setMsg((m) => ({ ...m, telegram: { type: 'error', text: err.message || 'Sinov xabari yuborilmadi.' } }));
    } finally {
      setBusy((b) => ({ ...b, telegram: false }));
    }
  };

  const uploadSeoImage = async (file) => {
    if (!file) return;
    setMsg((m) => ({ ...m, seo: null }));
    if (file.size > 8 * 1024 * 1024) {
      setMsg((m) => ({ ...m, seo: { type: 'error', text: 'Rasm hajmi 8 MB dan oshmasligi kerak.' } }));
      return;
    }
    setSeoUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('kind', 'seo');
      const res = await fetch('/api/admin/media', { method: 'POST', body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Rasmni yuklab bo\'lmadi.');
      setSeo((prev) => ({ ...prev, uz: { ...prev.uz, [seoPage]: { ...prev.uz[seoPage], image: data.url } } }));
    } catch (err) {
      setMsg((m) => ({ ...m, seo: { type: 'error', text: err.message || 'Rasmni yuklab bo\'lmadi.' } }));
    } finally {
      setSeoUploading(false);
    }
  };

  const currentSeo = seo?.[seoLocale]?.[seoPage] || { title: '', description: '', image: '' };
  const currentImage = seo?.uz?.[seoPage]?.image || '';
  const setSeoField = (key, value) => {
    if (key === 'image') {
      setSeo((prev) => ({ ...prev, uz: { ...prev.uz, [seoPage]: { ...prev.uz[seoPage], image: value } } }));
      return;
    }
    setSeo((prev) => ({
      ...prev,
      [seoLocale]: { ...prev[seoLocale], [seoPage]: { ...prev[seoLocale]?.[seoPage], [key]: value } },
    }));
  };
  const Alert = ({ name }) =>
    msg[name] ? (
      <div className={`admin-alert admin-alert--${msg[name].type === 'ok' ? 'ok' : 'error'}`} role="status">
        {msg[name].text}
      </div>
    ) : null;

  return (
    <>
      <nav className="settings-jump" aria-label="Sozlamalar bo'limlari">
        <a href="#s-aloqa">Aloqa va egasi</a>
        <a href="#s-narx">Narx</a>
        <a href="#s-seo">SEO</a>
        <a href="#s-telegram">Telegram bot</a>
        <a href="#s-email">Email</a>
      </nav>

      <form id="s-aloqa" className="acard settings-card" onSubmit={saveContact} noValidate>
        <div className="acard-head">
          <div>
            <h2>Aloqa, ijtimoiy tarmoqlar va loyiha egasi</h2>
            <p className="acard-sub">Telefon, email va manzil saytning header, footer va aloqa bo&apos;limlarida chiqadi. Bo&apos;sh ijtimoiy tarmoq havolasi saytda ko&apos;rinmaydi.</p>
          </div>
        </div>
        <div className="acc-grid">
          <div className="field">
            <label htmlFor="ct-phone">Telefon</label>
            <input id="ct-phone" type="tel" value={contact.phone} onChange={(e) => setContact((p) => ({ ...p, phone: e.target.value }))} maxLength={30} />
          </div>
          <div className="field">
            <label htmlFor="ct-email">Email</label>
            <input id="ct-email" type="email" value={contact.email} onChange={(e) => setContact((p) => ({ ...p, email: e.target.value }))} maxLength={120} />
          </div>
          <div className="field">
            <label htmlFor="ct-address">Manzil (saytda ko&apos;rinadi)</label>
            <input id="ct-address" type="text" value={contact.address} onChange={(e) => setContact((p) => ({ ...p, address: e.target.value }))} maxLength={200} />
          </div>
          <div className="field">
            <label htmlFor="ct-region">Hudud</label>
            <input id="ct-region" type="text" value={contact.region} onChange={(e) => setContact((p) => ({ ...p, region: e.target.value }))} maxLength={160} />
          </div>
          <div className="field">
            <label htmlFor="ct-owner">Loyiha egasining ismi</label>
            <input id="ct-owner" type="text" value={contact.ownerName} onChange={(e) => setContact((p) => ({ ...p, ownerName: e.target.value }))} maxLength={160} />
          </div>
          <div className="field">
            <label htmlFor="ct-person">Raqam ostida chiqadigan ism</label>
            <input id="ct-person" type="text" value={contact.contactPerson || ''} onChange={(e) => setContact((p) => ({ ...p, contactPerson: e.target.value }))} maxLength={120} placeholder="Jahonbek Murodullayev" />
            <p className="field-hint">Aloqa va ariza sahifalarida telefon raqami ostida ko&apos;rinadi.</p>
          </div>
          <div className="field">
            <label htmlFor="ct-role">Egasining yorlig&apos;i</label>
            <input id="ct-role" type="text" value={contact.ownerRole} onChange={(e) => setContact((p) => ({ ...p, ownerRole: e.target.value }))} maxLength={100} />
          </div>
          <div className="field">
            <label htmlFor="ct-telegram">Telegram havolasi <span className="alabel-optional">(ixtiyoriy)</span></label>
            <input id="ct-telegram" type="url" value={contact.telegram} onChange={(e) => setContact((p) => ({ ...p, telegram: e.target.value }))} maxLength={300} placeholder="https://t.me/..." />
            <p className="field-hint">To&apos;ldirilmaguncha saytda ko&apos;rinmaydi.</p>
          </div>
          <div className="field">
            <label htmlFor="ct-instagram">Instagram havolasi <span className="alabel-optional">(ixtiyoriy)</span></label>
            <input id="ct-instagram" type="url" value={contact.instagram} onChange={(e) => setContact((p) => ({ ...p, instagram: e.target.value }))} maxLength={300} placeholder="https://instagram.com/..." />
            <p className="field-hint">To&apos;ldirilmaguncha saytda ko&apos;rinmaydi.</p>
          </div>
        </div>
        <Alert name="contact" />
        <div className="admin-form-actions">
          <button type="submit" className="btn btn-primary" disabled={busy.contact}>{busy.contact ? 'Saqlanmoqda...' : 'Aloqa ma\'lumotlarini saqlash'}</button>
        </div>
      </form>

      <form id="s-narx" className="acard settings-card" onSubmit={savePricing} noValidate>
        <div className="acard-head">
          <div>
            <h2>Narx</h2>
            <p className="acard-sub">Narxni hozircha aniq aytmoqchi bo&apos;lmasangiz, bo&apos;sh qoldiring — saytda standart matn chiqadi.</p>
          </div>
        </div>
        <div className="field">
          <label htmlFor="pr-text">Narx matni</label>
          <textarea id="pr-text" rows={2} value={pricing.text} onChange={(e) => setPricing((p) => ({ ...p, text: e.target.value }))} maxLength={600} placeholder={PRICING_FALLBACK} />
          <p className="field-hint">Bo&apos;sh bo&apos;lsa saytda: «{PRICING_FALLBACK}».</p>
        </div>
        <div className="field" style={{ marginTop: 16 }}>
          <label htmlFor="pr-note">Qo&apos;shimcha izoh</label>
          <input id="pr-note" type="text" value={pricing.note} onChange={(e) => setPricing((p) => ({ ...p, note: e.target.value }))} maxLength={500} />
        </div>
        <Alert name="pricing" />
        <div className="admin-form-actions">
          <button type="submit" className="btn btn-primary" disabled={busy.pricing}>{busy.pricing ? 'Saqlanmoqda...' : 'Narx sozlamasini saqlash'}</button>
        </div>
      </form>

      <form id="s-seo" className="acard settings-card" onSubmit={saveSeo} noValidate>
        <div className="acard-head">
          <div>
            <h2>SEO va ulashish rasmi</h2>
            <p className="acard-sub">Har bir sahifaning qidiruv sarlavhasi va tavsifi 3 tilda tahrirlanadi. Ulashish rasmi barcha tillar uchun bitta.</p>
          </div>
        </div>
        <div className="adm-locale-tabs" role="tablist" aria-label="Tilni tanlash">
          {[{ code: 'uz', label: "O'zbekcha", short: 'UZ' }, { code: 'ru', label: 'Русский', short: 'RU' }, { code: 'en', label: 'English', short: 'EN' }].map((l) => (
            <button
              key={l.code}
              type="button"
              role="tab"
              aria-selected={seoLocale === l.code}
              className={seoLocale === l.code ? 'is-active' : ''}
              onClick={() => { setSeoLocale(l.code); setMsg((m) => ({ ...m, seo: null })); }}
            >
              {l.label} <small>{l.short}</small>
            </button>
          ))}
        </div>
        <div className="seo-layout">
          <div className="seo-pages" role="tablist" aria-label="Sahifalar">
            {SEO_PAGES.map((p) => (
              <button key={p.key} type="button" role="tab" aria-selected={seoPage === p.key} className={seoPage === p.key ? 'is-active' : undefined} onClick={() => setSeoPage(p.key)}>
                <span>{p.label}</span>
                <small>{p.path}</small>
              </button>
            ))}
          </div>
          <div className="seo-fields">
            <div className="seo-count-row">
              <span>Tanlangan sahifa: <strong>{SEO_PAGES.find((p) => p.key === seoPage)?.label}</strong> · {seoLocale.toUpperCase()}</span>
              <Link href={SEO_PAGES.find((p) => p.key === seoPage)?.path || '/'} target="_blank" className="abtn-link">Sahifani ochish</Link>
            </div>
            <div className="field">
              <label htmlFor="seo-title">Sarlavha <span className="alabel-optional">({(currentSeo.title || '').length}/180)</span></label>
              <input id="seo-title" type="text" value={currentSeo.title || ''} onChange={(e) => setSeoField('title', e.target.value)} maxLength={180} />
              <p className="field-hint">Qidiruv natijalarida va brauzer sahifa sarlavhasida ko&apos;rinadi. 60 belgigacha eng yaxshi.</p>
            </div>
            <div className="field">
              <label htmlFor="seo-desc">Tavsif <span className="alabel-optional">({(currentSeo.description || '').length}/500)</span></label>
              <textarea id="seo-desc" rows={3} value={currentSeo.description || ''} onChange={(e) => setSeoField('description', e.target.value)} maxLength={500} />
              <p className="field-hint">Qidiruv natijasida sarlavha ostida chiqadigan matn. 150–160 belgi eng yaxshi.</p>
            </div>
            <div className="field">
              <label>Ulashish rasmi (Open Graph, 1200×630) — barcha tillar uchun</label>
              <div className="seo-og-row">
                <div className="seo-og-preview">
                  {currentImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={currentImage} alt="Ulashish rasmi" />
                  ) : (
                    <span>Standart rasm ishlatiladi</span>
                  )}
                </div>
                <div className="seo-og-actions">
                  <label className="btn btn-outline btn-sm" htmlFor="seo-image">{seoUploading ? 'Yuklanmoqda...' : currentImage ? 'Rasmni almashtirish' : 'Rasm yuklash'}</label>
                  <input id="seo-image" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" disabled={seoUploading} onChange={(e) => { uploadSeoImage(e.target.files?.[0]); e.target.value = ''; }} />
                  {currentImage && (
                    <button type="button" className="abtn-link abtn-link--danger" onClick={() => setSeoField('image', '')}>Olib tashlash</button>
                  )}
                  <p className="field-hint">Rasm avtomatik 1200×630 o&apos;lchamga keltiriladi va WebP ko&apos;rinishida saqlanadi. Bo&apos;sh bo&apos;lsa standart ExaMock rasmi ishlatiladi.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <Alert name="seo" />
        <div className="admin-form-actions">
          <button type="submit" className="btn btn-primary" disabled={busy.seo}>{busy.seo ? 'Saqlanmoqda...' : 'Barcha SEO sozlamalarini saqlash'}</button>
        </div>
      </form>

      <form id="s-telegram" className="acard settings-card" onSubmit={saveTelegram} noValidate>
        <div className="acard-head">
          <div>
            <h2>Telegram bot bildirishnomalari</h2>
            <p className="acard-sub">Yangi ariza kelganda tanlangan chatga xabar yuboriladi. Bot tokeni va chat ID faqat panelda saqlanadi.</p>
          </div>
          <span className={`abadge ${tokenSet && telegram.chatId ? 'abadge--green' : 'abadge--muted'}`}>{tokenSet && telegram.chatId ? 'Sozlangan' : 'Sozlanmagan'}</span>
        </div>
        <div className="acc-grid">
          <div className="field">
            <label htmlFor="tg-token">Bot tokeni</label>
            <input
              id="tg-token"
              type="password"
              autoComplete="new-password"
              spellCheck="false"
              value={telegram.botToken}
              onChange={(e) => setTelegram((p) => ({ ...p, botToken: e.target.value }))}
              placeholder={tokenSet ? 'Token saqlangan — almashtirish uchun yangisini kiriting' : 'BotFather bergan token'}
              maxLength={120}
            />
            <p className="field-hint">@BotFather → /newbot yoki mavjud bot → /token.</p>
          </div>
          <div className="field">
            <label htmlFor="tg-chat">Chat ID</label>
            <input id="tg-chat" type="text" value={telegram.chatId} onChange={(e) => setTelegram((p) => ({ ...p, chatId: e.target.value }))} placeholder="Masalan: 123456789 yoki @kanal_nomi" maxLength={80} />
            <p className="field-hint">Shaxsiy chat uchun raqamli ID. Botni avval chatga qo&apos;shing yoki start bering.</p>
          </div>
        </div>
        <Alert name="telegram" />
        <div className="admin-form-actions">
          <button type="submit" className="btn btn-primary" disabled={busy.telegram}>{busy.telegram ? 'Yuborilmoqda...' : 'Telegram sozlamalarini saqlash'}</button>
          <button type="button" className="btn btn-outline" onClick={testTelegram} disabled={busy.telegram || (!tokenSet && !telegram.botToken) || !telegram.chatId}>
            Sinov xabari yuborish
          </button>
          {tokenSet && (
            <button type="button" className="abtn-link abtn-link--danger" disabled={busy.telegram} onClick={() => saveTelegram(null, { botToken: '', message: 'Bot tokeni o\'chirildi.' })}>
              Tokenni o&apos;chirish
            </button>
          )}
        </div>
      </form>

      <section id="s-email" className="acard settings-card">
        <div className="acard-head">
          <div>
            <h2>Email bildirishnomalari</h2>
            <p className="acard-sub">Yangi ariza haqida xabar aloqa bo&apos;limidagi email manzilga yuboriladi. Maxfiy kalitlar xavfsizlik uchun faqat server muhitida saqlanadi.</p>
          </div>
          <span className={`abadge ${emailReady ? 'abadge--green' : 'abadge--muted'}`}>{emailReady ? 'Sozlangan' : 'Sozlanmagan'}</span>
        </div>
        <div className="email-setup">
          <p>
            {emailReady
              ? 'Email xizmati muhit o\'zgaruvchilari orqali ulangan. Har bir yangi ariza uchun xabar yuboriladi; holati «Arizalar» bo\'limida ko\'rinadi.'
              : 'Hozircha email xizmati ulanmagan. Arizalar panelga baribir tushadi, lekin email xabari yuborilmaydi. Ulash uchun serverda quyidagi muhit o\'zgaruvchilaridan birini kiriting:'}
          </p>
          {!emailReady && (
            <div className="email-env">
              <div>
                <strong>1-variant — Resend</strong>
                <code>RESEND_API_KEY=re_...</code>
                <code>MAIL_FROM=ExaMock &lt;xabar@examock.uz&gt;</code>
              </div>
              <div>
                <strong>2-variant — SMTP</strong>
                <code>SMTP_HOST=smtp.example.com</code>
                <code>SMTP_PORT=587</code>
                <code>SMTP_USER=...</code>
                <code>SMTP_PASS=...</code>
              </div>
            </div>
          )}
          <p className="field-hint">Qabul qiluvchi manzil: <strong>{contact.email}</strong> (aloqa sozlamalaridan olinadi). O&apos;zgartirish uchun serverni qayta ishga tushiring.</p>
        </div>
      </section>
    </>
  );
}
