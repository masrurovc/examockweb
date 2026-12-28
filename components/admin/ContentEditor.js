'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AdminIcon } from './AdminIcons';

const GROUPS = [
  {
    id: 'hero',
    title: 'Birinchi ekran',
    desc: 'Asosiy sarlavha, izoh va tugmalar.',
    fields: [
      { key: 'eyebrow', label: 'Yuqori kichik yozuv', type: 'text' },
      { key: 'titleLine1', label: 'Sarlavha — 1-qator', type: 'text' },
      { key: 'titleAccent', label: 'Sarlavha — urg\'uli qism (binafsha rang)', type: 'text' },
      { key: 'lead', label: 'Izoh matni', type: 'textarea', rows: 3 },
      { key: 'primaryCta', label: 'Asosiy tugma matni', type: 'text' },
      { key: 'secondaryCta', label: 'Ikkinchi tugma matni', type: 'text' },
      { key: 'micro1', label: 'Pastki belgi 1', type: 'text' },
      { key: 'micro2', label: 'Pastki belgi 2', type: 'text' },
      { key: 'micro3', label: 'Pastki belgi 3', type: 'text' },
    ],
  },
  {
    id: 'video',
    title: 'Demo video bo\'limi',
    desc: 'Video bo\'limining sarlavhasi va matni.',
    fields: [
      { key: 'eyebrow', label: 'Yuqori kichik yozuv', type: 'text' },
      { key: 'title', label: 'Sarlavha', type: 'text' },
      { key: 'lead', label: 'Izoh', type: 'textarea', rows: 2 },
    ],
  },
  {
    id: 'formats',
    title: 'Ikki format',
    desc: 'DTM va milliy sertifikat kartochkalari.',
    fields: [
      { key: 'eyebrow', label: 'Yuqori kichik yozuv', type: 'text' },
      { key: 'title', label: 'Sarlavha', type: 'text' },
      { key: 'lead', label: 'Qisqa izoh', type: 'textarea', rows: 2 },
      { key: 'dtmTag', label: 'DTM — yorliq', type: 'text' },
      { key: 'dtmTitle', label: 'DTM — sarlavha', type: 'text' },
      { key: 'dtmText', label: 'DTM — matn', type: 'textarea', rows: 3 },
      { key: 'dtmPoints', label: 'DTM — bandlar (har biri yangi qatorda)', type: 'lines', rows: 4 },
      { key: 'dtmCta', label: 'DTM — tugma matni', type: 'text' },
      { key: 'natTag', label: 'Milliy sertifikat — yorliq', type: 'text' },
      { key: 'natTitle', label: 'Milliy sertifikat — sarlavha', type: 'text' },
      { key: 'natText', label: 'Milliy sertifikat — matn', type: 'textarea', rows: 3 },
      { key: 'natPoints', label: 'Milliy sertifikat — bandlar (har biri yangi qatorda)', type: 'lines', rows: 4 },
      { key: 'natCta', label: 'Milliy sertifikat — tugma matni', type: 'text' },
    ],
  },
  {
    id: 'pricing',
    title: 'Narx bo\'limi',
    desc: 'Narx matnining o\'zi «Sozlamalar → Narx» bo\'limida kiritiladi.',
    fields: [
      { key: 'eyebrow', label: 'Yuqori kichik yozuv', type: 'text' },
      { key: 'title', label: 'Kichik sarlavha', type: 'text' },
    ],
  },
  {
    id: 'book',
    title: 'Har o\'quvchiga o\'z kitobi',
    desc: 'Interaktiv kitoblar bo\'limi.',
    fields: [
      { key: 'eyebrow', label: 'Yuqori kichik yozuv', type: 'text' },
      { key: 'title', label: 'Sarlavha', type: 'text' },
      { key: 'lead', label: 'Izoh', type: 'textarea', rows: 3 },
      { key: 'hint', label: 'Ko\'rsatma (tugma yonida)', type: 'text' },
      { key: 'note', label: 'Namuna eslatmasi', type: 'text' },
    ],
  },
  {
    id: 'gets',
    title: 'Maktab nima oladi',
    desc: 'Hisobot bo\'limi sarlavhasi.',
    fields: [
      { key: 'eyebrow', label: 'Yuqori kichik yozuv', type: 'text' },
      { key: 'title', label: 'Sarlavha', type: 'text' },
      { key: 'lead', label: 'Izoh', type: 'textarea', rows: 2 },
    ],
  },
  {
    id: 'need',
    title: 'Maktabdan nima kerak',
    desc: 'To\'q fonli bo\'lim.',
    fields: [
      { key: 'eyebrow', label: 'Yuqori kichik yozuv', type: 'text' },
      { key: 'title', label: 'Katta sarlavha', type: 'text' },
      { key: 'text', label: 'Asosiy matn', type: 'textarea', rows: 3 },
      { key: 'point1', label: '1-band sarlavhasi', type: 'text' },
      { key: 'point1Text', label: '1-band izohi', type: 'text' },
      { key: 'point2', label: '2-band sarlavhasi', type: 'text' },
      { key: 'point2Text', label: '2-band izohi', type: 'text' },
      { key: 'note', label: 'Pastki eslatma', type: 'text' },
    ],
  },
  {
    id: 'tournament',
    title: 'Turnir bo\'limi',
    desc: 'Bosh sahifadagi turnir matnlari. Sana va homiylar «Turnir» bo\'limida.',
    fields: [
      { key: 'eyebrow', label: 'Yuqori kichik yozuv', type: 'text' },
      { key: 'title', label: 'Sarlavha', type: 'text' },
      { key: 'lead', label: 'Izoh', type: 'textarea', rows: 3 },
    ],
  },
  {
    id: 'about',
    title: 'Loyiha haqida',
    desc: 'Loyiha matni, shior va egasining yorlig\'i.',
    fields: [
      { key: 'eyebrow', label: 'Yuqori kichik yozuv', type: 'text' },
      { key: 'title', label: 'Sarlavha', type: 'text' },
      { key: 'text1', label: '1-xatboshi', type: 'textarea', rows: 3 },
      { key: 'text2', label: '2-xatboshi', type: 'textarea', rows: 2 },
      { key: 'quote', label: 'Shior', type: 'text' },
      { key: 'ownerLabel', label: 'Egasining yorlig\'i', type: 'text' },
    ],
  },
  {
    id: 'contact',
    title: 'Ariza va aloqa sarlavhasi',
    desc: 'Ariza bo\'liming yuqori qismi.',
    fields: [
      { key: 'eyebrow', label: 'Yuqori kichik yozuv', type: 'text' },
      { key: 'title', label: 'Sarlavha', type: 'text' },
      { key: 'lead', label: 'Izoh', type: 'textarea', rows: 2 },
    ],
  },
  {
    id: 'faqhead',
    section: 'faq',
    title: 'Savol-javob sarlavhasi',
    desc: 'Savollarning o\'zi pastdagi «Savol-javoblar» bo\'limida.',
    fields: [
      { key: 'eyebrow', label: 'Yuqori kichik yozuv', type: 'text' },
      { key: 'title', label: 'Sarlavha', type: 'text' },
      { key: 'lead', label: 'Izoh', type: 'textarea', rows: 2 },
    ],
  },
  {
    id: 'footer',
    title: 'Footer',
    desc: 'Sayt pastidagi qisqa tavsif.',
    fields: [{ key: 'text', label: 'Footer matni', type: 'textarea', rows: 3 }],
  },
];

const VISUAL_LABELS = {
  apply: 'Ariza (mini forma)',
  bot: 'Telegram bot',
  exam: 'Kitob va varaqa',
  check: 'Tekshirish',
  result: 'Natija xabari',
};

const LOCALE_TABS = [
  { code: 'uz', label: "O'zbekcha" },
  { code: 'ru', label: 'Русский' },
  { code: 'en', label: 'English' },
];

export default function ContentEditor({ initialContent, initialSteps, initialFaqs }) {
  const [locale, setLocale] = useState('uz');
  const [contentAll, setContentAll] = useState(initialContent);
  const [stepsAll, setStepsAll] = useState(initialSteps);
  const [faqsAll, setFaqsAll] = useState(initialFaqs);
  const [dirty, setDirty] = useState({ uz: false, ru: false, en: false });
  const [open, setOpen] = useState({ hero: true, steps: true, faqs: true });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const content = contentAll[locale];
  const steps = stepsAll[locale] || [];
  const faqs = faqsAll[locale] || [];
  const isDirty = Boolean(dirty[locale]);

  const toggle = (id) => setOpen((p) => ({ ...p, [id]: !p[id] }));
  const markDirty = () => {
    setDirty((prev) => ({ ...prev, [locale]: true }));
    setMessage(null);
  };
  const replaceLocale = (map, next) => ({ ...map, [locale]: next });

  const setField = (section, key, value) => {
    setContentAll((prev) => replaceLocale(prev, { ...prev[locale], [section]: { ...prev[locale][section], [key]: value } }));
    markDirty();
  };

  const setStep = (idx, key, value) => {
    setStepsAll((prev) => replaceLocale(prev, prev[locale].map((s, i) => (i === idx ? { ...s, [key]: value } : s))));
    markDirty();
  };

  const setFaq = (idx, key, value) => {
    setFaqsAll((prev) => replaceLocale(prev, prev[locale].map((f, i) => (i === idx ? { ...f, [key]: value } : f))));
    markDirty();
  };

  const addFaq = () => {
    setFaqsAll((prev) => replaceLocale(prev, [...prev[locale], { _key: `new-${Date.now()}`, question: '', answer: '' }]));
    markDirty();
  };

  const removeFaq = (idx) => {
    if (faqs.length <= 1) {
      setMessage({ type: 'error', text: 'Kamida bitta savol-javob qoldiring.' });
      return;
    }
    setFaqsAll((prev) => replaceLocale(prev, prev[locale].filter((_, i) => i !== idx)));
    markDirty();
  };

  const moveFaq = (idx, dir) => {
    const to = idx + dir;
    if (to < 0 || to >= faqs.length) return;
    setFaqsAll((prev) => {
      const list = [...prev[locale]];
      [list[idx], list[to]] = [list[to], list[idx]];
      return replaceLocale(prev, list);
    });
    markDirty();
  };

  const save = async () => {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    const sendingLocale = locale;
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locale: sendingLocale,
          content: contentAll[sendingLocale],
          steps: stepsAll[sendingLocale],
          faqs: faqsAll[sendingLocale].map(({ question, answer }) => ({ question, answer })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Saqlanmadi.');
      setContentAll(data.content);
      setStepsAll(data.steps);
      setFaqsAll(data.faqs);
      setDirty((prev) => ({ ...prev, [sendingLocale]: false }));
      setMessage({ type: 'ok', text: 'Barcha o\'zgarishlar saqlandi va saytda yangilandi.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Saqlashda xatolik yuz berdi.' });
    } finally {
      setBusy(false);
    }
  };

  const faqCount = useMemo(() => faqs.length, [faqs]);

  return (
    <>
      <div className="adm-locale-tabs" role="tablist" aria-label="Tilni tanlash">
        {LOCALE_TABS.map((l) => (
          <button
            key={l.code}
            type="button"
            role="tab"
            aria-selected={locale === l.code}
            className={locale === l.code ? 'is-active' : ''}
            onClick={() => { setLocale(l.code); setMessage(null); }}
          >
            {l.label}
            {dirty[l.code] && <span className="adm-dot" aria-label="Saqlanmagan o'zgarish" />}
          </button>
        ))}
      </div>

      <div className="adm-savebar">
        <div>
          {message ? (
            <span className={`save-state save-state--${message.type}`} role="status">{message.text}</span>
          ) : isDirty ? (
            <span className="save-state save-state--dirty">Saqlanmagan o&apos;zgarishlar bor</span>
          ) : (
            <span className="save-state">Barcha o&apos;zgarishlar saqlangan</span>
          )}
        </div>
        <button type="button" className="btn btn-primary" onClick={save} disabled={busy || !isDirty}>
          {busy ? 'Saqlanmoqda...' : 'O\'zgarishlarni saqlash'}
        </button>
      </div>

      <div className="acc-list">
        {GROUPS.map((group) => {
          const section = group.section || group.id;
          const isOpen = Boolean(open[group.id]);
          return (
            <section key={group.id} className={`acard acc-card${isOpen ? ' is-open' : ''}`}>
              <button type="button" className="acc-head" onClick={() => toggle(group.id)} aria-expanded={isOpen}>
                <span>
                  <strong>{group.title}</strong>
                  <small>{group.desc}</small>
                </span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {isOpen && (
                <div className="acc-body">
                  <div className="acc-grid">
                    {group.fields.map((field) => {
                      const id = `cf-${locale}-${group.id}-${field.key}`;
                      const raw = content?.[section]?.[field.key];
                      const value = field.type === 'lines' ? (Array.isArray(raw) ? raw.join('\n') : '') : raw ?? '';
                      const full = field.type === 'lines' || field.type === 'textarea';
                      return (
                        <div key={field.key} className={`field${full ? ' acc-full' : ''}`}>
                          <label htmlFor={id}>{field.label}</label>
                          {field.type === 'textarea' || field.type === 'lines' ? (
                            <textarea
                              id={id}
                              rows={field.rows || 3}
                              value={value}
                              onChange={(e) => setField(section, field.key, field.type === 'lines' ? e.target.value.split('\n') : e.target.value)}
                            />
                          ) : (
                            <input id={id} type="text" value={value} onChange={(e) => setField(section, field.key, e.target.value)} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {group.id === 'pricing' && (
                    <p className="acc-hint">
                      Narx matni va qo&apos;shimcha izohni <Link href="/boshqaruv/sozlamalar">Sozlamalar → Narx</Link> bo&apos;limida tahrirlaysiz.
                    </p>
                  )}
                </div>
              )}
            </section>
          );
        })}

        {/* Bosqichlar */}
        <section className={`acard acc-card${open.steps ? ' is-open' : ''}`}>
          <button type="button" className="acc-head" onClick={() => toggle('steps')} aria-expanded={Boolean(open.steps)}>
            <span>
              <strong>Qanday ishlaydi — bosqichlar</strong>
              <small>Besh bosqichning sarlavhasi va matni. Vizual har bir bosqichda o&apos;z joyida qoladi.</small>
            </span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          {open.steps && (
            <div className="acc-body">
              <div className="acc-grid">
                <div className="field">
                  <label htmlFor="steps-eyebrow">Yuqori kichik yozuv</label>
                  <input id="steps-eyebrow" type="text" value={content.steps.eyebrow || ''} onChange={(e) => setField('steps', 'eyebrow', e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="steps-lead">Qisqa izoh</label>
                  <input id="steps-lead" type="text" value={content.steps.lead || ''} onChange={(e) => setField('steps', 'lead', e.target.value)} />
                </div>
                <div className="field acc-full">
                  <label htmlFor="steps-title">Sarlavha</label>
                  <input id="steps-title" type="text" value={content.steps.title || ''} onChange={(e) => setField('steps', 'title', e.target.value)} />
                </div>
              </div>
              <div className="step-edit-list">
                {steps.map((step, idx) => (
                  <div key={step.visual} className="step-edit-row">
                    <div className="step-edit-num">
                      <span>{String(idx + 1).padStart(2, '0')}</span>
                      <small>{VISUAL_LABELS[step.visual] || step.visual}</small>
                    </div>
                    <div className="step-edit-fields">
                      <div className="field">
                        <label htmlFor={`step-title-${locale}-${step.visual}`}>Sarlavha</label>
                        <input id={`step-title-${locale}-${step.visual}`} type="text" value={step.title} onChange={(e) => setStep(idx, 'title', e.target.value)} />
                      </div>
                      <div className="field">
                        <label htmlFor={`step-text-${locale}-${step.visual}`}>Matn</label>
                        <textarea id={`step-text-${locale}-${step.visual}`} rows={2} value={step.text} onChange={(e) => setStep(idx, 'text', e.target.value)} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* FAQ */}
        <section className={`acard acc-card${open.faqs ? ' is-open' : ''}`}>
          <button type="button" className="acc-head" onClick={() => toggle('faqs')} aria-expanded={Boolean(open.faqs)}>
            <span>
              <strong>Savol-javoblar <em className="acount">{faqCount}</em></strong>
              <small>Bosh sahifadagi ko&apos;p so&apos;raladigan savollar. Tartibini o&apos;zgartirish va o&apos;chirish mumkin.</small>
            </span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          {open.faqs && (
            <div className="acc-body">
              <div className="faq-edit-list">
                {faqs.map((faq, idx) => (
                  <div key={faq.id || faq._key || idx} className="faq-edit-row">
                    <div className="faq-edit-head">
                      <span>Savol {String(idx + 1).padStart(2, '0')}</span>
                      <div className="faq-edit-tools">
                        <button type="button" className="abtn-icon" onClick={() => moveFaq(idx, -1)} disabled={idx === 0} aria-label="Yuqoriga surish" title="Yuqoriga">
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        </button>
                        <button type="button" className="abtn-icon" onClick={() => moveFaq(idx, 1)} disabled={idx === faqs.length - 1} aria-label="Pastga surish" title="Pastga">
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        </button>
                        <button type="button" className="abtn-icon abtn-icon--danger" onClick={() => removeFaq(idx)} aria-label="Savolni o'chirish" title="O'chirish">
                          <AdminIcon name="trash" size={15} />
                        </button>
                      </div>
                    </div>
                    <div className="field">
                      <label htmlFor={`faq-q-${locale}-${idx}`}>Savol</label>
                      <input id={`faq-q-${locale}-${idx}`} type="text" value={faq.question} onChange={(e) => setFaq(idx, 'question', e.target.value)} maxLength={320} />
                    </div>
                    <div className="field">
                      <label htmlFor={`faq-a-${locale}-${idx}`}>Javob</label>
                      <textarea id={`faq-a-${locale}-${idx}`} rows={3} value={faq.answer} onChange={(e) => setFaq(idx, 'answer', e.target.value)} maxLength={4000} />
                    </div>
                  </div>
                ))}
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={addFaq}>
                <AdminIcon name="plus" size={16} /> Yangi savol qo&apos;shish
              </button>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
