'use client';

import { useMemo, useState } from 'react';
import { ADMIN_STATUS_LIST } from './status';
import { formatDateUz, telHref } from '../../lib/utils';

const NOTIF_LABEL = { sent: 'Yuborildi', error: 'Xatolik', skipped: 'Sozlanmagan' };
const CHANNEL_LABEL = { email: 'Email', telegram: 'Telegram' };

export default function ApplicationsClient({ initialApps }) {
  const [apps, setApps] = useState(initialApps);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [openId, setOpenId] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [busy, setBusy] = useState({});
  const [messages, setMessages] = useState({});

  const statusLabel = (v) => ADMIN_STATUS_LIST.find((s) => s.value === v)?.label || v;
  const counts = useMemo(() => {
    const c = { all: apps.length };
    for (const s of ADMIN_STATUS_LIST) c[s.value] = apps.filter((a) => a.status === s.value).length;
    return c;
  }, [apps]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return apps.filter((a) => {
      if (status !== 'all' && a.status !== status) return false;
      if (!q) return true;
      return [a.school, a.name, a.phone, a.district, a.topic, a.subjects, String(a.id)]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [apps, query, status]);

  const draftFor = (app) => drafts[app.id] || { status: app.status, admin_note: app.admin_note || '' };
  const setDraft = (app, patch) => {
    setDrafts((prev) => ({ ...prev, [app.id]: { ...draftFor(app), ...patch } }));
  };

  const saveApp = async (app) => {
    const draft = draftFor(app);
    setBusy((b) => ({ ...b, [app.id]: 'saving' }));
    setMessages((m) => ({ ...m, [app.id]: '' }));
    try {
      const res = await fetch(`/api/admin/applications/${app.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Saqlanmadi');
      setApps((prev) => prev.map((a) => (a.id === app.id ? { ...a, ...data.application } : a)));
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[app.id];
        return next;
      });
      setMessages((m) => ({ ...m, [app.id]: 'Saqlandi' }));
    } catch (err) {
      setMessages((m) => ({ ...m, [app.id]: err.message || 'Xatolik yuz berdi' }));
    } finally {
      setBusy((b) => ({ ...b, [app.id]: '' }));
    }
  };

  const notifyAgain = async (app) => {
    setBusy((b) => ({ ...b, [app.id]: 'notify' }));
    setMessages((m) => ({ ...m, [app.id]: '' }));
    try {
      const res = await fetch(`/api/admin/applications/${app.id}/notify`, { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Xabar yuborilmadi');
      setApps((prev) =>
        prev.map((a) => (a.id === app.id ? { ...a, notifications: data.notifications || a.notifications } : a))
      );
      const sent = (data.results || []).filter((r) => r.status === 'sent').length;
      setMessages((m) => ({ ...m, [app.id]: sent ? `Xabar yuborildi (${sent}).` : 'Xabar yuborilmadi: xizmat sozlanmagan yoki xatolik.' }));
    } catch (err) {
      setMessages((m) => ({ ...m, [app.id]: err.message || 'Xatolik yuz berdi' }));
    } finally {
      setBusy((b) => ({ ...b, [app.id]: '' }));
    }
  };

  const exportHref = `/api/admin/applications/export${status !== 'all' ? `?status=${encodeURIComponent(status)}` : ''}`;

  return (
    <>
      <div className="app-toolbar">
        <div className="app-search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
            <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Maktab, ism, telefon yoki fan bo'yicha qidirish..."
            aria-label="Arizalarni qidirish"
          />
        </div>
        <a className="btn btn-primary btn-sm" href={exportHref} download>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M4 19.5h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Excel&apos;ga yuklab olish
        </a>
      </div>

      <div className="app-filters" role="group" aria-label="Holat bo'yicha filtr">
        <button type="button" className={status === 'all' ? 'is-active' : undefined} onClick={() => setStatus('all')}>
          Barchasi <span>{counts.all}</span>
        </button>
        {ADMIN_STATUS_LIST.map((s) => (
          <button key={s.value} type="button" className={status === s.value ? 'is-active' : undefined} onClick={() => setStatus(s.value)}>
            {s.label} <span>{counts[s.value] || 0}</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="acard aempty">
          <strong>{apps.length === 0 ? 'Hozircha ariza yo\'q' : 'Bu shartlarga mos ariza topilmadi'}</strong>
          <p>
            {apps.length === 0
              ? 'Saytdagi ariza formasi orqali kelgan murojaatlar shu ro\'yxatga tushadi.'
              : 'Qidiruv so\'zini o\'zgartiring yoki holat filtrini «Barchasi»ga qaytaring.'}
          </p>
        </div>
      ) : (
        <div className="app-list">
          {filtered.map((app) => {
            const isOpen = openId === app.id;
            const draft = draftFor(app);
            const notifs = app.notifications || [];
            return (
              <article key={app.id} className={`app-item${isOpen ? ' is-open' : ''}`}>
                <button
                  type="button"
                  className="app-summary"
                  onClick={() => setOpenId(isOpen ? null : app.id)}
                  aria-expanded={isOpen}
                  aria-controls={`app-detail-${app.id}`}
                >
                  <span className="app-col app-col-main">
                    <strong>{app.school}</strong>
                    <small>
                      #{app.id} {app.district ? `· ${app.district}` : ''}
                    </small>
                  </span>
                  <span className="app-col app-col-name">
                    <strong>{app.name}</strong>
                    <small>{app.topic}</small>
                  </span>
                  <span className="app-col app-col-phone">
                    <strong>{app.phone}</strong>
                    <small>{app.students ? `${app.students} o'quvchi` : 'Soni ko\'rsatilmagan'}</small>
                  </span>
                  <span className="app-col app-col-date">
                    <strong>{app.format || 'Format tanlanmagan'}</strong>
                    <small>{formatDateUz(app.created_at, { withTime: true })}</small>
                  </span>
                  <span className="app-col app-col-status">
                    <span className={`astatus astatus--${app.status}`}>{statusLabel(app.status)}</span>
                    <svg className="app-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </button>

                {isOpen && (
                  <div className="app-detail" id={`app-detail-${app.id}`}>
                    <div className="app-detail-info">
                      <div className="app-info-grid">
                        <div>
                          <span>Mavzu</span>
                          <strong>{app.topic}</strong>
                        </div>
                        <div>
                          <span>Maktab</span>
                          <strong>{app.school}</strong>
                        </div>
                        <div>
                          <span>Tuman / shahar</span>
                          <strong>{app.district || 'Ko\'rsatilmagan'}</strong>
                        </div>
                        <div>
                          <span>Ism</span>
                          <strong>{app.name}</strong>
                        </div>
                        <div>
                          <span>Telefon</span>
                          <strong>
                            <a href={telHref(app.phone)}>{app.phone}</a>
                          </strong>
                        </div>
                        <div>
                          <span>O&apos;quvchilar soni</span>
                          <strong>{app.students ?? 'Ko\'rsatilmagan'}</strong>
                        </div>
                        <div>
                          <span>Format</span>
                          <strong>{app.format || 'Ko\'rsatilmagan'}</strong>
                        </div>
                        <div>
                          <span>Fanlar</span>
                          <strong>{app.subjects || 'Ko\'rsatilmagan'}</strong>
                        </div>
                        <div className="span-2">
                          <span>Izoh</span>
                          <strong>{app.comment || 'Izoh yozilmagan'}</strong>
                        </div>
                      </div>

                      <div className="app-notifs">
                        <span className="app-notifs-title">Bildirishnomalar</span>
                        <div className="app-notifs-list">
                          {['email', 'telegram'].map((channel) => {
                            const n = notifs.find((x) => x.channel === channel);
                            return (
                              <div key={channel} className={`app-notif app-notif--${n?.status || 'none'}`} title={n?.detail || ''}>
                                <strong>{CHANNEL_LABEL[channel]}</strong>
                                <span>{n ? NOTIF_LABEL[n.status] || n.status : 'Hali yuborilmagan'}</span>
                              </div>
                            );
                          })}
                        </div>
                        {notifs.some((n) => n.detail) && (
                          <details className="app-notif-details">
                            <summary>Tafsilotlarni ko&apos;rish</summary>
                            {notifs.map((n) => (
                              <p key={`${n.channel}-${n.created_at}`}>
                                <b>{CHANNEL_LABEL[n.channel]}:</b> {n.detail}
                              </p>
                            ))}
                          </details>
                        )}
                      </div>
                    </div>

                    <div className="app-detail-control">
                      <div className="field">
                        <label htmlFor={`status-${app.id}`}>Holat</label>
                        <div className="select-wrap">
                          <select id={`status-${app.id}`} value={draft.status} onChange={(e) => setDraft(app, { status: e.target.value })}>
                            {ADMIN_STATUS_LIST.map((s) => (
                              <option key={s.value} value={s.value}>
                                {s.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="field">
                        <label htmlFor={`note-${app.id}`}>Ichki izoh</label>
                        <textarea
                          id={`note-${app.id}`}
                          rows="4"
                          maxLength={3000}
                          value={draft.admin_note}
                          onChange={(e) => setDraft(app, { admin_note: e.target.value })}
                          placeholder="Faqat panelda ko'rinadi: qo'ng'iroq natijasi, kelishilgan sana..."
                        />
                      </div>
                      <div className="app-detail-actions">
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => saveApp(app)} disabled={busy[app.id] === 'saving'}>
                          {busy[app.id] === 'saving' ? 'Saqlanmoqda...' : 'O\'zgarishni saqlash'}
                        </button>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => notifyAgain(app)} disabled={busy[app.id] === 'notify'}>
                          {busy[app.id] === 'notify' ? 'Yuborilmoqda...' : 'Xabarni qayta yuborish'}
                        </button>
                        <a href={telHref(app.phone)} className="btn btn-outline btn-sm">
                          Qo&apos;ng&apos;iroq qilish
                        </a>
                      </div>
                      {messages[app.id] && (
                        <p className="app-message" role="status">
                          {messages[app.id]}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
