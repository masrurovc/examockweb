'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AdminIcon } from './AdminIcons';
import { BLOCK_TYPES, STYLE_OPTIONS, makeBlock, slugifyAscii, isValidSlug } from '../../lib/pages';

const LOCALE_TABS = [
  { code: 'uz', label: "O'zbekcha" },
  { code: 'ru', label: 'Русский' },
  { code: 'en', label: 'English' },
];

function fullSeo(seo) {
  const out = {};
  for (const code of ['uz', 'ru', 'en']) {
    out[code] = { title: seo?.[code]?.title || '', description: seo?.[code]?.description || '' };
  }
  return out;
}

function blockTitle(block, locale) {
  const d = block.data || {};
  const pick = (v) => (v && typeof v === 'object' ? v[locale] || v.uz || '' : v || '');
  const raw = pick(d.title) || pick(d.text) || pick(d.label) || pick(d.eyebrow) || (Array.isArray(d.items) && d.items[0] ? pick(d.items[0].title) || pick(d.items[0].question) : '') || '';
  return raw.slice(0, 70);
}

export default function PageBuilder({ page }) {
  const router = useRouter();
  const [id, setId] = useState(page?.id || null);
  const [slug, setSlug] = useState(page?.slug || '');
  const [slugTouched, setSlugTouched] = useState(Boolean(page?.slug));
  const [status, setStatus] = useState(page?.status || 'published');
  const [navEnabled, setNavEnabled] = useState(page ? Boolean(page.nav_enabled) : true);
  const [navOrder, setNavOrder] = useState(page?.nav_order ?? 0);
  const [titles, setTitles] = useState({ uz: '', ru: '', en: '', ...(page?.titles || {}) });
  const [seo, setSeo] = useState(() => fullSeo(page?.seo));
  const [blocks, setBlocks] = useState(() => (Array.isArray(page?.blocks) ? page.blocks : []));
  const [locale, setLocale] = useState('uz');
  const [openBlock, setOpenBlock] = useState(() => (page?.blocks?.[0]?.id ? { [page.blocks[0].id]: true } : {}));
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const note = (text, type = 'ok') => setMessage({ type, text });

  const updateTitle = (code, value) => {
    setTitles((prev) => ({ ...prev, [code]: value }));
    if (!slugTouched && code === 'uz') setSlug(slugifyAscii(value));
    setMessage(null);
  };

  const updateSeo = (code, key, value) => {
    setSeo((prev) => ({ ...prev, [code]: { ...prev[code], [key]: value } }));
    setMessage(null);
  };

  const patchBlock = (blockId, updater) => {
    setBlocks((prev) => prev.map((b) => (b.id === blockId ? updater(b) : b)));
    setMessage(null);
  };

  const setLocalized = (blockId, fieldKey, value) => {
    patchBlock(blockId, (b) => ({
      ...b,
      data: { ...b.data, [fieldKey]: { ...(b.data[fieldKey] || {}), [locale]: value } },
    }));
  };

  const setPlain = (blockId, fieldKey, value) => {
    patchBlock(blockId, (b) => ({ ...b, data: { ...b.data, [fieldKey]: value } }));
  };

  const setStyle = (blockId, key, value) => {
    patchBlock(blockId, (b) => ({ ...b, style: { ...(b.style || {}), [key]: value } }));
  };

  const setItem = (blockId, fieldKey, idx, subKey, value, localized = true) => {
    patchBlock(blockId, (b) => {
      const list = Array.isArray(b.data[fieldKey]) ? [...b.data[fieldKey]] : [];
      const current = list[idx] || {};
      if (localized) {
        list[idx] = { ...current, [subKey]: { ...(current[subKey] || {}), [locale]: value } };
      } else {
        list[idx] = { ...current, [subKey]: String(value).replace(/^\s+|\s+$/g, '') };
      }
      return { ...b, data: { ...b.data, [fieldKey]: list } };
    });
  };

  const addItem = (blockId, fieldKey, type) => {
    const blank = type === 'faq'
      ? { question: { uz: '', ru: '', en: '' }, answer: { uz: '', ru: '', en: '' } }
      : type === 'gallery'
        ? { src: { uz: '', ru: '', en: '' }, caption: { uz: '', ru: '', en: '' } }
        : { title: { uz: '', ru: '', en: '' }, text: { uz: '', ru: '', en: '' } };
    patchBlock(blockId, (b) => ({
      ...b,
      data: { ...b.data, [fieldKey]: [...(Array.isArray(b.data[fieldKey]) ? b.data[fieldKey] : []), blank] },
    }));
  };

  const removeItem = (blockId, fieldKey, idx) => {
    patchBlock(blockId, (b) => ({
      ...b,
      data: { ...b.data, [fieldKey]: (b.data[fieldKey] || []).filter((_, i) => i !== idx) },
    }));
  };

  const addBlock = (type) => {
    const block = makeBlock(type);
    if (!block) return;
    setBlocks((prev) => [...prev, block]);
    setOpenBlock((prev) => ({ ...prev, [block.id]: true }));
    setPaletteOpen(false);
    setMessage(null);
  };

  const moveBlock = (idx, dir) => {
    const to = idx + dir;
    if (to < 0 || to >= blocks.length) return;
    setBlocks((prev) => {
      const list = [...prev];
      [list[idx], list[to]] = [list[to], list[idx]];
      return list;
    });
    setMessage(null);
  };

  const duplicateBlock = (blockId) => {
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.id === blockId);
      if (idx < 0) return prev;
      const copy = JSON.parse(JSON.stringify(prev[idx]));
      copy.id = `b-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const list = [...prev];
      list.splice(idx + 1, 0, copy);
      return list;
    });
    setMessage(null);
  };

  const removeBlock = (blockId) => {
    if (!window.confirm("Bu blokni sahifadan o'chirasizmi?")) return;
    setBlocks((prev) => prev.filter((b) => b.id !== blockId));
    setMessage(null);
  };

  const save = async () => {
    if (busy) return;
    const cleanSlug = slug.trim().toLowerCase();
    if (!cleanSlug) {
      note('Avval sahifa manzilini (slug) kiriting.', 'error');
      return;
    }
    if (!isValidSlug(cleanSlug)) {
      note("Slug faqat kichik lotin harflari, raqamlar va chiziqchadan iborat bo'lsin (2–60 belgi). Band manzilni tanlamang.", 'error');
      return;
    }
    if (!titles.uz.trim()) {
      note("Sahifa nomini (o'zbekcha) kiriting.", 'error');
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(id ? `/api/admin/pages/${id}` : '/api/admin/pages', {
        method: id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: cleanSlug,
          status,
          nav_enabled: navEnabled,
          nav_order: Number(navOrder) || 0,
          titles,
          seo,
          blocks,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Saqlanmadi.');
      const saved = data.page;
      setId(saved.id);
      setSlug(saved.slug);
      setTitles({ uz: '', ru: '', en: '', ...saved.titles });
      setSeo(fullSeo(saved.seo));
      setBlocks(saved.blocks || []);
      setStatus(saved.status);
      setNavEnabled(Boolean(saved.nav_enabled));
      setNavOrder(saved.nav_order ?? 0);
      setSlugTouched(true);
      note(`Sahifa saqlandi va saytda yangilandi: /${saved.slug}`, 'ok');
      if (!id) router.replace(`/boshqaruv/sahifalar/${saved.id}`);
      router.refresh();
    } catch (err) {
      note(err.message || 'Saqlashda xatolik yuz berdi.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const currentSeo = seo[locale] || { title: '', description: '' };

  return (
    <>
      <div className="adm-savebar">
        <div>
          {message ? (
            <span className={`save-state save-state--${message.type}`} role="status">{message.text}</span>
          ) : (
            <span className="save-state">{id ? `Manzil: /${slug || '…'} · ${blocks.length} blok` : 'Yangi sahifa — hali saqlanmagan'}</span>
          )}
        </div>
        <div className="pb-savebar-actions">
          {id && slug && isValidSlug(slug) && (
            <Link href={`/${slug}`} target="_blank" className="btn btn-outline btn-sm">
              Ko&apos;rish <AdminIcon name="external" size={15} />
            </Link>
          )}
          <button type="button" className="btn btn-primary" onClick={save} disabled={busy}>
            {busy ? 'Saqlanmoqda...' : id ? "O'zgarishlarni saqlash" : 'Sahifani yaratish'}
          </button>
        </div>
      </div>

      {/* Sozlamalar */}
      <section className={`acard acc-card${settingsOpen ? ' is-open' : ''}`}>
        <button type="button" className="acc-head" onClick={() => setSettingsOpen((v) => !v)} aria-expanded={settingsOpen}>
          <span>
            <strong>Sahifa sozlamalari</strong>
            <small>Nomi, manzil (slug), menyu tugmasi, holat va SEO.</small>
          </span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        {settingsOpen && (
          <div className="acc-body">
            <div className="acc-grid">
              <div className="field">
                <label htmlFor="pb-slug">Sahifa manzili (slug)</label>
                <div className="pb-slug-row">
                  <span>/</span>
                  <input
                    id="pb-slug"
                    type="text"
                    value={slug}
                    placeholder="masalan: maktablar-uchun"
                    onChange={(e) => { setSlugTouched(true); setSlug(slugifyAscii(e.target.value)); setMessage(null); }}
                  />
                </div>
                <p className="acc-hint">Faqat kichik lotin harflari, raqamlar va chiziqcha. Saytda: /
                  {slug || '…'}</p>
              </div>
              <div className="field">
                <label htmlFor="pb-status">Holat</label>
                <select id="pb-status" value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="published">Chop etilgan (saytda ko&apos;rinadi)</option>
                  <option value="draft">Qoralama (saytda ko&apos;rinmaydi)</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="pb-title-uz">Sahifa nomi — o&apos;zbekcha *</label>
                <input id="pb-title-uz" type="text" value={titles.uz} onChange={(e) => updateTitle('uz', e.target.value)} maxLength={120} />
              </div>
              <div className="field">
                <label htmlFor="pb-title-ru">Sahifa nomi — русский</label>
                <input id="pb-title-ru" type="text" value={titles.ru} onChange={(e) => updateTitle('ru', e.target.value)} maxLength={120} />
              </div>
              <div className="field">
                <label htmlFor="pb-title-en">Sahifa nomi — English</label>
                <input id="pb-title-en" type="text" value={titles.en} onChange={(e) => updateTitle('en', e.target.value)} maxLength={120} />
              </div>
              <div className="field">
                <label htmlFor="pb-nav-order">Menyudagi tartib raqami</label>
                <input id="pb-nav-order" type="number" min="0" max="999" value={navOrder} onChange={(e) => setNavOrder(e.target.value)} />
                <p className="acc-hint">Kichik raqam menyuda oldinroq turadi.</p>
              </div>
              <div className="field acc-full">
                <label className="pb-check">
                  <input type="checkbox" checked={navEnabled} onChange={(e) => setNavEnabled(e.target.checked)} />
                  <span>Sayt navbarida alohida tugma bo&apos;lib chiqsin</span>
                </label>
                <p className="acc-hint">Tugma matni joriy tildagi «Sahifa nomi» dan olinadi. O&apos;chirilsa, sahifa faqat to&apos;g&apos;ridan-to&apos;g&apos;ri havola orqali ochiladi.</p>
              </div>
            </div>

            <div className="pb-seo">
              <h3>SEO — {LOCALE_TABS.find((l) => l.code === locale)?.label}</h3>
              <div className="acc-grid">
                <div className="field acc-full">
                  <label htmlFor="pb-seo-title">SEO sarlavha</label>
                  <input
                    id="pb-seo-title"
                    type="text"
                    value={currentSeo.title}
                    placeholder="Bo'sh qoldirilsa, sahifa nomi ishlatiladi"
                    onChange={(e) => updateSeo(locale, 'title', e.target.value)}
                    maxLength={180}
                  />
                </div>
                <div className="field acc-full">
                  <label htmlFor="pb-seo-desc">SEO tavsif</label>
                  <textarea
                    id="pb-seo-desc"
                    rows={2}
                    value={currentSeo.description}
                    placeholder="Qidiruv tizimlari uchun qisqa tavsif"
                    onChange={(e) => updateSeo(locale, 'description', e.target.value)}
                    maxLength={500}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Til tanlash */}
      <div className="adm-locale-tabs pb-locale-tabs" role="tablist" aria-label="Kontent tili">
        {LOCALE_TABS.map((l) => (
          <button
            key={l.code}
            type="button"
            role="tab"
            aria-selected={locale === l.code}
            className={locale === l.code ? 'is-active' : ''}
            onClick={() => setLocale(l.code)}
          >
            {l.label}
          </button>
        ))}
        <span className="pb-locale-note">Bloklar ichidagi matnlar tanlangan tilda tahrirlanadi.</span>
      </div>

      {/* Bloklar */}
      {blocks.length === 0 ? (
        <div className="acard">
          <div className="aempty">
            <strong>Sahifa hozircha bo&apos;sh</strong>
            <p>Quyidagi «Blok qo&apos;shish» tugmasini bosing va sahifani bo&apos;limlardan yig&apos;ing.</p>
          </div>
        </div>
      ) : (
        <div className="pb-blocks">
          {blocks.map((block, idx) => {
            const def = BLOCK_TYPES[block.type];
            if (!def) return null;
            const isOpen = Boolean(openBlock[block.id]);
            const st = block.style || {};
            const preview = blockTitle(block, locale) || def.label;
            return (
              <section key={block.id} className={`acard pb-block${isOpen ? ' is-open' : ''}${block.hidden ? ' is-hidden' : ''}`}>
                <div className="pb-block-head">
                  <button type="button" className="pb-block-toggle" onClick={() => setOpenBlock((p) => ({ ...p, [block.id]: !p[block.id] }))} aria-expanded={isOpen}>
                    <span className="pb-block-num">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="pb-block-copy">
                      <strong>{preview}</strong>
                      <small>{def.label}{block.hidden ? ' · yashirilgan' : ''}</small>
                    </span>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <div className="pb-block-tools">
                    <button type="button" className="abtn-icon" onClick={() => moveBlock(idx, -1)} disabled={idx === 0} title="Yuqoriga" aria-label="Yuqoriga surish">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </button>
                    <button type="button" className="abtn-icon" onClick={() => moveBlock(idx, 1)} disabled={idx === blocks.length - 1} title="Pastga" aria-label="Pastga surish">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </button>
                    <button
                      type="button"
                      className={`abtn-icon${block.hidden ? ' is-active' : ''}`}
                      onClick={() => patchBlock(block.id, (b) => ({ ...b, hidden: !b.hidden }))}
                      title={block.hidden ? "Saytda ko'rsatish" : 'Saytda yashirish'}
                      aria-label={block.hidden ? "Saytda ko'rsatish" : 'Saytda yashirish'}
                    >
                      {block.hidden ? (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 3l18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 5.2A9.6 9.6 0 0 1 12 5c5 0 8.5 4.4 9.5 7-.4 1-1.2 2.3-2.4 3.5M6.2 6.8C4.6 8 3.4 9.7 2.5 12c1 2.6 4.5 7 9.5 7 1.5 0 2.9-.4 4.1-1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.5 12C3.5 9.4 7 5 12 5s8.5 4.4 9.5 7c-1 2.6-4.5 7-9.5 7s-8.5-4.4-9.5-7Z" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.8" /></svg>
                      )}
                    </button>
                    <button type="button" className="abtn-icon" onClick={() => duplicateBlock(block.id)} title="Nusxalash" aria-label="Blokni nusxalash">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.8" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" stroke="currentColor" strokeWidth="1.8" /></svg>
                    </button>
                    <button type="button" className="abtn-icon abtn-icon--danger" onClick={() => removeBlock(block.id)} title="O'chirish" aria-label="Blokni o'chirish">
                      <AdminIcon name="trash" size={15} />
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="acc-body">
                    <div className="pb-style-row">
                      <div className="field">
                        <label htmlFor={`pb-w-${block.id}`}>Kenglik</label>
                        <select id={`pb-w-${block.id}`} value={st.width || 'normal'} onChange={(e) => setStyle(block.id, 'width', e.target.value)}>
                          {STYLE_OPTIONS.width.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                        </select>
                      </div>
                      <div className="field">
                        <label htmlFor={`pb-s-${block.id}`}>Fon (shisha)</label>
                        <select id={`pb-s-${block.id}`} value={st.surface || 'none'} onChange={(e) => setStyle(block.id, 'surface', e.target.value)}>
                          {STYLE_OPTIONS.surface.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                        </select>
                      </div>
                      <div className="field">
                        <label htmlFor={`pb-a-${block.id}`}>Tekislash</label>
                        <select id={`pb-a-${block.id}`} value={st.align || 'left'} onChange={(e) => setStyle(block.id, 'align', e.target.value)}>
                          {STYLE_OPTIONS.align.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                        </select>
                      </div>
                      <div className="field">
                        <label htmlFor={`pb-p-${block.id}`}>Atrof bo&apos;sh joy</label>
                        <select id={`pb-p-${block.id}`} value={st.pad || 'md'} onChange={(e) => setStyle(block.id, 'pad', e.target.value)}>
                          {STYLE_OPTIONS.pad.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                        </select>
                      </div>
                    </div>

                    <div className="acc-grid">
                      {def.fields.map((field) => {
                        const fid = `pb-${block.id}-${field.key}`;
                        const raw = block.data?.[field.key];
                        if (field.type === 'items' || field.type === 'faq' || field.type === 'gallery') {
                          const list = Array.isArray(raw) ? raw : [];
                          return (
                            <div key={field.key} className="field acc-full pb-items">
                              <label>{field.label}</label>
                              {list.map((item, i) => (
                                <div key={i} className="pb-item">
                                  <div className="pb-item-head">
                                    <span>{field.type === 'faq' ? `Savol ${i + 1}` : field.type === 'gallery' ? `Rasm ${i + 1}` : `${i + 1}-band`}</span>
                                    <button type="button" className="abtn-icon abtn-icon--danger" onClick={() => removeItem(block.id, field.key, i)} aria-label="Bandni o'chirish" title="O'chirish">
                                      <AdminIcon name="trash" size={14} />
                                    </button>
                                  </div>
                                  {field.type === 'faq' && (
                                    <>
                                      <div className="field">
                                        <label htmlFor={`${fid}-q-${i}`}>Savol ({locale.toUpperCase()})</label>
                                        <input id={`${fid}-q-${i}`} type="text" value={item.question?.[locale] || ''} onChange={(e) => setItem(block.id, field.key, i, 'question', e.target.value)} />
                                      </div>
                                      <div className="field">
                                        <label htmlFor={`${fid}-a-${i}`}>Javob ({locale.toUpperCase()})</label>
                                        <textarea id={`${fid}-a-${i}`} rows={2} value={item.answer?.[locale] || ''} onChange={(e) => setItem(block.id, field.key, i, 'answer', e.target.value)} />
                                      </div>
                                    </>
                                  )}
                                  {field.type === 'gallery' && (
                                    <>
                                      <div className="field">
                                        <label htmlFor={`${fid}-src-${i}`}>Rasm manzili (/api/media/... yoki https://...)</label>
                                        <input id={`${fid}-src-${i}`} type="text" value={item.src?.[locale] || ''} onChange={(e) => setItem(block.id, field.key, i, 'src', e.target.value)} />
                                      </div>
                                      <div className="field">
                                        <label htmlFor={`${fid}-cap-${i}`}>Izoh ({locale.toUpperCase()})</label>
                                        <input id={`${fid}-cap-${i}`} type="text" value={item.caption?.[locale] || ''} onChange={(e) => setItem(block.id, field.key, i, 'caption', e.target.value)} />
                                      </div>
                                    </>
                                  )}
                                  {field.type === 'items' && (
                                    <>
                                      <div className="field">
                                        <label htmlFor={`${fid}-t-${i}`}>Sarlavha ({locale.toUpperCase()})</label>
                                        <input id={`${fid}-t-${i}`} type="text" value={item.title?.[locale] || ''} onChange={(e) => setItem(block.id, field.key, i, 'title', e.target.value)} />
                                      </div>
                                      <div className="field">
                                        <label htmlFor={`${fid}-d-${i}`}>Matn ({locale.toUpperCase()})</label>
                                        <textarea id={`${fid}-d-${i}`} rows={2} value={item.text?.[locale] || ''} onChange={(e) => setItem(block.id, field.key, i, 'text', e.target.value)} />
                                      </div>
                                    </>
                                  )}
                                </div>
                              ))}
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => addItem(block.id, field.key, field.type)}>
                                <AdminIcon name="plus" size={15} /> Yana qo&apos;shish
                              </button>
                            </div>
                          );
                        }

                        if (field.type === 'select') {
                          return (
                            <div key={field.key} className="field">
                              <label htmlFor={fid}>{field.label}</label>
                              <select id={fid} value={raw || ''} onChange={(e) => setPlain(block.id, field.key, e.target.value)}>
                                {(field.options || []).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                              </select>
                            </div>
                          );
                        }

                        if (field.type === 'image' || field.type === 'url') {
                          return (
                            <div key={field.key} className="field acc-full">
                              <label htmlFor={fid}>{field.label}</label>
                              <input
                                id={fid}
                                type="text"
                                value={typeof raw === 'string' ? raw : ''}
                                placeholder={field.type === 'url' ? '/ariza yoki https://...' : '/api/media/... yoki https://...'}
                                onChange={(e) => setPlain(block.id, field.key, e.target.value)}
                              />
                            </div>
                          );
                        }

                        const value = raw && typeof raw === 'object' ? raw[locale] || '' : '';
                        const big = field.type === 'textarea';
                        return (
                          <div key={field.key} className={`field${big ? ' acc-full' : ''}`}>
                            <label htmlFor={fid}>{field.label} <small style={{ opacity: 0.6 }}>({locale.toUpperCase()})</small></label>
                            {big ? (
                              <textarea id={fid} rows={field.big ? 6 : 3} value={value} onChange={(e) => setLocalized(block.id, field.key, e.target.value)} />
                            ) : (
                              <input id={fid} type="text" value={value} onChange={(e) => setLocalized(block.id, field.key, e.target.value)} />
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
      )}

      {/* Blok qo'shish */}
      <div className="pb-add">
        <button type="button" className="btn btn-dark btn-lg" onClick={() => setPaletteOpen((v) => !v)} aria-expanded={paletteOpen}>
          <AdminIcon name={paletteOpen ? 'close' : 'plus'} size={18} /> {paletteOpen ? 'Yopish' : "Blok qo'shish"}
        </button>
        {paletteOpen && (
          <div className="pb-palette">
            {Object.entries(BLOCK_TYPES).map(([type, def]) => (
              <button key={type} type="button" className="pb-palette-item" onClick={() => addBlock(type)}>
                <strong>{def.label}</strong>
                <small>{def.hint}</small>
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
