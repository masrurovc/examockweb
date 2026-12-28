import Link from 'next/link';
import { db } from '../../../../lib/db';
import { formatDateUz } from '../../../../lib/utils';
import { AdminIcon } from '../../../../components/admin/AdminIcons';
import DeleteNewsButton from '../../../../components/admin/DeleteNewsButton';

export const dynamic = 'force-dynamic';

export default function AdminNewsPage() {
  const news = db.prepare('SELECT * FROM news ORDER BY id DESC').all();
  return (
    <>
      <div className="admin-head">
        <div>
          <p className="admin-kicker">Yangiliklar</p>
          <h1>Yangiliklar</h1>
          <p>Yozilgan maqolalar. Qoralama saytda ko&apos;rinmaydi; chop etilganlari «Yangiliklar» menyusida chiqadi.</p>
        </div>
        <div className="admin-head-actions">
          <Link href="/boshqaruv/yangiliklar/yangi" className="btn btn-primary btn-sm">
            <AdminIcon name="plus" size={16} /> Yangilik yozish
          </Link>
        </div>
      </div>

      {news.length === 0 ? (
        <div className="acard aempty">
          <strong>Hozircha yangilik yo&apos;q</strong>
          <p>Birinchi maqolani yozing. Chop etilguncha sayt menyusida «Yangiliklar» bo&apos;limi ko&apos;rinmaydi.</p>
          <Link href="/boshqaruv/yangiliklar/yangi" className="btn btn-primary btn-sm" style={{ marginTop: 14 }}>
            Yangilik yozish
          </Link>
        </div>
      ) : (
        <div className="news-admin-list">
          {news.map((n) => (
            <article key={n.id} className={`acard news-admin-item${n.status !== 'published' ? ' is-draft' : ''}`}>
              <div className="news-admin-cover">
                {n.cover_image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={n.cover_image} alt="" loading="lazy" />
                ) : (
                  <span>Rasm yo&apos;q</span>
                )}
              </div>
              <div className="news-admin-body">
                <div className="news-admin-meta">
                  <span className={`abadge ${n.status === 'published' ? 'abadge--green' : 'abadge--muted'}`}>
                    {n.status === 'published' ? 'Chop etilgan' : 'Qoralama'}
                  </span>
                  <small>{n.status === 'published' ? formatDateUz(n.published_at) : `Yaratilgan: ${formatDateUz(n.created_at)}`}</small>
                </div>
                <h2>{n.title}</h2>
                {n.excerpt && <p>{n.excerpt}</p>}
                <span className="news-admin-slug">/yangiliklar/{n.slug}</span>
                <div className="news-admin-actions">
                  <Link href={`/boshqaruv/yangiliklar/${n.id}`} className="btn btn-outline btn-sm">Tahrirlash</Link>
                  {n.status === 'published' && (
                    <Link href={`/yangiliklar/${n.slug}`} target="_blank" className="btn btn-outline btn-sm">
                      Ko&apos;rish <AdminIcon name="external" size={14} />
                    </Link>
                  )}
                  <DeleteNewsButton id={n.id} title={n.title} />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
