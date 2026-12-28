'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AdminIcon } from './AdminIcons';

const LOCALE_TABS = [
  { code: 'uz', label: "O'zbekcha", short: 'UZ' },
  { code: 'ru', label: 'Русский', short: 'RU' },
  { code: 'en', label: 'English', short: 'EN' },
];
const EMPTY_TEXT = { title: '', excerpt: '', content: '', seoTitle: '', seoDescription: '' };

export default function NewsEditor({ initial }) {
  const router = useRouter();
  const isNew = !initial?.id;
  const [locale, setLocale] = useState('uz');
  const [form, setForm] = useState({
    title: initial?.title || '',
    slug: initial?.slug || '',
    excerpt: initial?.excerpt || '',
    content: initial?.content || '',
    seoTitle: initial?.seo_title || '',
    seoDescription: initial?.seo_description || '',
    coverImage: initial?.cover_image || '',
    i18n: {
      ru: { ...EMPTY_TEXT, ...(initial?.i18n?.ru || {}) },
      en: { ...EMPTY_TEXT, ...(initial?.i18n?.en || {}) },
    },
  });
  const [currentStatus, setCurrentStatus] = useState(initial?.status || 'draft');
  const [currentSlug, setCurrentSlug] = useState(initial?.slug || '');
  const [busy, setBusy] = useState('');
  const [uploading, setUploading] = useState(false);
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

  const uploadCover = async (file) => {
    if (!file) return;
    setMsg(null);
    if (file.size > 8 * 1024 * 1024) {
      setMsg({ type: 'error', text: 'Rasm hajmi 8 MB dan oshmasligi kerak.' });
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('kind', 'cover');
      const res = await fetch('/api/admin/media', { method: 'POST', body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Rasmni yuklab bo\'lmadi.');
      setForm((p) => ({ ...p, coverImage: data.url }));
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Rasmni yuklab bo\'lmadi.' });
    } finally {
      setUploading(false);
    }
  };

  const validate = (targetStatus) => {
    if (form.title.trim().length < 3) return 'O\'zbekcha sarlavhani kiriting (kamida 3 belgi).';
    if (targetStatus === 'published' && form.content.trim().length < 20) return 'Chop etish uchun o\'zbekcha maqola matnini yozing (kamida 20 belgi).';
    for (const loc of ['ru', 'en']) {
      const row = form.i18n[loc];
      const label = loc === 'ru' ? 'Ruscha' : 'Inglizcha';
      const hasAny = row.title.trim() || row.content.trim() || row.excerpt.trim() || row.seoTitle.trim() || row.seoDescription.trim();
      if (!hasAny) continue;
      if (row.title.trim().length < 3) return `${label} sarlavhani to'liq kiriting (kamida 3 belgi) yoki barcha maydonlarni bo'sh qoldiring.`;
      if (row.content.trim().length < 20) return `${label} maqola matnini yozing (kamida 20 belgi) yoki barcha maydonlarni bo'sh qoldiring.`;
    }
    return null;
  };

  const save = async (targetStatus) => {
    if (busy) return;
    setMsg(null);
    const problem = validate(targetStatus);
    if (problem) {
      setMsg({ type: 'error', text: problem });
      return;
    }
    setBusy(targetStatus);
    try {
      const payload = { ...form, status: targetStatus };
      const res = await fetch(isNew ? '/api/admin/news' : `/api/admin/news/${initial.id}`, {
        method: isNew ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Saqlanmadi.');
      if (isNew) {
        router.push('/boshqaruv/yangiliklar');
        router.refresh();
        return;
      }
      setCurrentStatus(data.news.status);
      setCurrentSlug(data.news.slug);
      setForm((p) => ({
        ...p,
        slug: data.news.slug,
        i18n: {
          ru: { ...EMPTY_TEXT, ...(data.news.i18n?.ru || {}) },
          en: { ...EMPTY_TEXT, ...(data.news.i18n?.en || {}) },
        },
      }));
      setMsg({ type: 'ok', text: targetStatus === 'published' ? 'Yangilik chop etildi va saytda ko\'rinadi.' : 'Qoralama saqlandi. Yangilik saytda ko\'rinmaydi.' });
      router.refresh();
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Saqlashda xatolik.' });
    } finally {
      setBusy('');
    }
  };

  const uzTitle = form.title;
  const uzExcerpt = form.excerpt;

  return (
    <>
      <div className="admin-head">
        <div>
          <p className="admin-kicker">
            <Link href="/boshqaruv/yangiliklar" className="admin-back-link">← Yangiliklar</Link>
          </p>
          <h1>{isNew ? 'Yangi yangilik' : 'Yangilikni tahrirlash'}</h1>
          <p>{isNew ? 'Sarlavha, matn va rasmni qo\'shing. Har bir til alohida kiritiladi. Qoralama sifatida saqlash yoki darhol chop etish mumkin.' : 'O\'zgartirishlarni saqlang. Chop etilgan maqola saytda darhol yangilanadi.'}</p>
        </div>
        {!isNew && currentStatus === 'published' && currentSlug && (
          <div className="admin-head-actions">
            <Link href={`/yangiliklar/${currentSlug}`} target="_blank" className="btn btn-outline btn-sm">
              Saytda ko&apos;rish <AdminIcon name="external" size={15} />
            </Link>
          </div>
        )}
      </div>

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

      <div className="news-edit-layout">
        <div className="news-edit-main">
          {locale !== 'uz' && (
            <div className="admin-alert admin-alert--ok" role="note" style={{ marginBottom: 14 }}>
              {locale === 'ru' ? 'Ruscha' : 'Inglizcha'} matn. Maydonlarni bo&apos;sh qoldirsangiz, saytda o&apos;zbekcha matn ko&apos;rinadi.
            </div>
          )}
          <section className="acard">
            <div className="field">
              <label htmlFor="news-title">Sarlavha{locale !== 'uz' ? ` (${locale.toUpperCase()})` : ''}</label>
              <input
                id="news-title"
                type="text"
                value={val('title')}
                onChange={(e) => set('title', e.target.value)}
                maxLength={200}
                placeholder={locale === 'uz' ? 'Yangilik sarlavhasi' : uzTitle || 'Yangilik sarlavhasi'}
              />
            </div>
            {locale === 'uz' && (
              <div className="field" style={{ marginTop: 16 }}>
                <label htmlFor="news-slug">Havola manzili (slug)</label>
                <input id="news-slug" type="text" value={form.slug} onChange={(e) => setCommon('slug', e.target.value.toLowerCase().replace(/\s+/g, '-'))} maxLength={120} placeholder="Bo'sh qoldirsangiz, sarlavhadan avtomatik yaratiladi" />
                <p className="field-hint">Saytda barcha tillar uchun bitta manzil: /yangiliklar/<strong>{form.slug || 'avtomatik-yaratiladi'}</strong></p>
              </div>
            )}
            <div className="field" style={{ marginTop: 16 }}>
              <label htmlFor="news-excerpt">Qisqa tavsif{locale !== 'uz' ? ` (${locale.toUpperCase()})` : ''}</label>
              <textarea
                id="news-excerpt"
                rows={2}
                value={val('excerpt')}
                onChange={(e) => set('excerpt', e.target.value)}
                maxLength={700}
                placeholder={locale === 'uz' ? "Ro'yxatda va ulashishda ko'rinadigan qisqa matn" : uzExcerpt || "Ro'yxatda va ulashishda ko'rinadigan qisqa matn"}
              />
            </div>
            <div className="field" style={{ marginTop: 16 }}>
              <label htmlFor="news-content">Maqola matni{locale !== 'uz' ? ` (${locale.toUpperCase()})` : ''}</label>
              <textarea
                id="news-content"
                rows={18}
                value={val('content')}
                onChange={(e) => set('content', e.target.value)}
                placeholder={locale === 'uz'
                  ? 'Maqola matnini shu yerga yozing.\n\n## Kichik sarlavha\n**Qalin matn** uchun ikki yulduzcha ishlatiladi.\n- Ro\'yxat bandi\n- Yana bir band\n\n[Havola matni](https://examock.uz)'
                  : "Matnni shu yerga yozing. Formatlash o'zbekcha matndagi kabi ishlaydi."}
              />
              <p className="field-hint">
                Oddiy matn yozing. Formatlash: <code>## Sarlavha</code>, <code>**qalin**</code>, <code>- ro&apos;yxat</code>, <code>[matn](https://...)</code>. Bo&apos;sh qator yangi xatboshi boshlaydi.
              </p>
            </div>
          </section>

          <section className="acard" style={{ marginTop: 18 }}>
            <div className="acard-head">
              <div>
                <h2>SEO va ulashish{locale !== 'uz' ? ` (${locale.toUpperCase()})` : ''}</h2>
                <p className="acard-sub">Bo&apos;sh qoldirsangiz, shu tildagi sarlavha va qisqa tavsifdan foydalaniladi.</p>
              </div>
            </div>
            <div className="field">
              <label htmlFor="news-seo-title">Qidiruv uchun sarlavha</label>
              <input
                id="news-seo-title"
                type="text"
                value={val('seoTitle')}
                onChange={(e) => set('seoTitle', e.target.value)}
                maxLength={200}
                placeholder={val('title') || uzTitle || 'Yangilik sarlavhasi'}
              />
            </div>
            <div className="field" style={{ marginTop: 16 }}>
              <label htmlFor="news-seo-desc">Qidiruv va ulashish uchun tavsif</label>
              <textarea
                id="news-seo-desc"
                rows={2}
                value={val('seoDescription')}
                onChange={(e) => set('seoDescription', e.target.value)}
                maxLength={500}
                placeholder={val('excerpt') || uzExcerpt || 'Qisqa tavsif'}
              />
            </div>
          </section>
        </div>

        <aside className="news-edit-side">
          <section className="acard">
            <div className="acard-head">
              <div>
                <h2>Muqova rasmi</h2>
                <p className="acard-sub">Barcha tillar uchun bitta rasm. 16:10 nisbatda chiroyli ko&apos;rinadi. 8 MB gacha.</p>
              </div>
            </div>
            <div className="news-cover-preview">
              {form.coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={form.coverImage} alt="Muqova ko'rinishi" />
              ) : (
                <span>Rasm tanlanmagan</span>
              )}
            </div>
            <div className="news-cover-actions">
              <label className="btn btn-outline btn-sm" htmlFor="news-cover">
                {uploading ? 'Yuklanmoqda...' : form.coverImage ? 'Rasmni almashtirish' : 'Rasm yuklash'}
              </label>
              <input
                id="news-cover"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="sr-only"
                disabled={uploading}
                onChange={(e) => {
                  uploadCover(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
              {form.coverImage && (
                <button type="button" className="abtn-link abtn-link--danger" onClick={() => setCommon('coverImage', '')}>
                  Olib tashlash
                </button>
              )}
            </div>
          </section>

          <section className="acard news-publish-card">
            <span className="ainfo-label">Holat</span>
            <strong>{currentStatus === 'published' ? 'Chop etilgan' : 'Qoralama'}</strong>
            <small>{currentStatus === 'published' ? 'Saytda ko\'rinadi' : 'Saytda ko\'rinmaydi'}</small>
            {msg && <div className={`admin-alert admin-alert--${msg.type === 'ok' ? 'ok' : 'error'}`} role="status" style={{ marginTop: 14 }}>{msg.text}</div>}
            <div className="news-publish-actions">
              {currentStatus === 'published' ? (
                <>
                  <button type="button" className="btn btn-primary btn-block" onClick={() => save('published')} disabled={Boolean(busy)}>
                    {busy === 'published' ? 'Saqlanmoqda...' : 'O\'zgarishlarni saqlash'}
                  </button>
                  <button type="button" className="btn btn-outline btn-block" onClick={() => save('draft')} disabled={Boolean(busy)}>
                    {busy === 'draft' ? 'Saqlanmoqda...' : 'Qoralamaga qaytarish'}
                  </button>
                </>
              ) : (
                <>
                  <button type="button" className="btn btn-primary btn-block" onClick={() => save('published')} disabled={Boolean(busy)}>
                    {busy === 'published' ? 'Chop etilmoqda...' : 'Chop etish'}
                  </button>
                  <button type="button" className="btn btn-outline btn-block" onClick={() => save('draft')} disabled={Boolean(busy)}>
                    {busy === 'draft' ? 'Saqlanmoqda...' : 'Qoralamani saqlash'}
                  </button>
                </>
              )}
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}
