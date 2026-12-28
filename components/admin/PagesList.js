'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AdminIcon } from './AdminIcons';

export default function PagesList({ initialPages }) {
  const router = useRouter();
  const [pages, setPages] = useState(initialPages);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const remove = async (page) => {
    if (!window.confirm(`«${page.titles?.uz || page.slug}» sahifasini butunlay o'chirasizmi?`)) return;
    setBusyId(page.id);
    setError('');
    try {
      const res = await fetch(`/api/admin/pages/${page.id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "O'chirilmadi.");
      setPages((prev) => prev.filter((p) => p.id !== page.id));
      router.refresh();
    } catch (err) {
      setError(err.message || "O'chirishda xatolik.");
    } finally {
      setBusyId(null);
    }
  };

  if (pages.length === 0) {
    return (
      <div className="acard">
        <div className="aempty">
          <strong>Hozircha maxsus sahifa yo&apos;q</strong>
          <p>«Yangi sahifa» tugmasi bilan konstruktorda sahifa yarating: bloklarni qo&apos;shing, matnlarni 3 tilda yozing va slug tanlang.</p>
          <Link href="/boshqaruv/sahifalar/yangi" className="btn btn-primary" style={{ marginTop: 16 }}>
            <AdminIcon name="plus" size={17} /> Yangi sahifa
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      {error && <div className="anote" role="alert"><strong>{error}</strong></div>}
      <div className="apage-list">
        {pages.map((p) => (
          <article key={p.id} className="acard apage-row">
            <div className="apage-main">
              <div className="apage-title">
                <strong>{p.titles?.uz || '(nomsiz)'}</strong>
                <span className={`astatus ${p.status === 'published' ? 'astatus--kelishildi' : 'astatus--yangi'}`}>
                  {p.status === 'published' ? 'Chop etilgan' : 'Qoralama'}
                </span>
                {p.nav_enabled ? <span className="apage-tag">Menyuda</span> : null}
              </div>
              <div className="apage-meta">
                <code>/{p.slug}</code>
                <span>· {Array.isArray(p.blocks) ? p.blocks.length : 0} blok</span>
                <span>· RU: {p.titles?.ru ? 'bor' : 'yo\'q'}</span>
                <span>· EN: {p.titles?.en ? 'bor' : 'yo\'q'}</span>
              </div>
            </div>
            <div className="apage-actions">
              <Link href={`/${p.slug}`} target="_blank" className="btn btn-outline btn-sm">
                Ko&apos;rish <AdminIcon name="external" size={15} />
              </Link>
              <Link href={`/boshqaruv/sahifalar/${p.id}`} className="btn btn-primary btn-sm">
                Tahrirlash
              </Link>
              <button type="button" className="abtn-icon abtn-icon--danger" onClick={() => remove(p)} disabled={busyId === p.id} aria-label="Sahifani o'chirish" title="O'chirish">
                <AdminIcon name="trash" size={16} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
