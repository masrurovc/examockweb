import Link from 'next/link';
import { db, getTelegram, getActiveVideo } from '../../../lib/db';
import { APPLICATION_STATUSES } from '../../../lib/defaults';
import { formatDateUz } from '../../../lib/utils';
import { AdminIcon } from '../../../components/admin/AdminIcons';

export const dynamic = 'force-dynamic';

export default function AdminDashboardPage() {
  const totalApps = db.prepare('SELECT COUNT(*) AS c FROM applications').get().c;
  const newApps = db.prepare("SELECT COUNT(*) AS c FROM applications WHERE status = 'yangi'").get().c;
  const agreedApps = db.prepare("SELECT COUNT(*) AS c FROM applications WHERE status = 'kelishildi'").get().c;
  const videoCount = db.prepare('SELECT COUNT(*) AS c FROM videos').get().c;
  const activeVideo = getActiveVideo();
  const publishedNews = db.prepare("SELECT COUNT(*) AS c FROM news WHERE status = 'published'").get().c;
  const draftNews = db.prepare("SELECT COUNT(*) AS c FROM news WHERE status = 'draft'").get().c;
  const recent = db.prepare('SELECT * FROM applications ORDER BY id DESC LIMIT 5').all();
  const telegram = getTelegram();
  const emailReady = Boolean(process.env.RESEND_API_KEY || process.env.SMTP_HOST);
  const telegramReady = Boolean(telegram.botToken && telegram.chatId);
  const statusLabel = (v) => APPLICATION_STATUSES.find((s) => s.value === v)?.label || v;

  const quick = [
    { href: '/boshqaruv/arizalar', label: 'Arizalarni ko\'rish', text: 'Yangi arizalar, holat va ichki izohlar', icon: 'inbox' },
    { href: '/boshqaruv/videolar', label: 'Demo video yuklash', text: 'Saytdagi asosiy videoni almashtirish', icon: 'video' },
    { href: '/boshqaruv/matnlar', label: 'Sayt matnlarini tahrirlash', text: 'Sarlavhalar, bosqichlar, savol-javoblar', icon: 'text' },
    { href: '/boshqaruv/yangiliklar/yangi', label: 'Yangilik yozish', text: 'Qoralama yoki chop etilgan maqola', icon: 'news' },
  ];

  return (
    <>
      <div className="admin-head">
        <div>
          <p className="admin-kicker">Umumiy ko&apos;rinish</p>
          <h1>Boshqaruv paneli</h1>
          <p>Sayt, arizalar va kontent shu yerdan boshqariladi.</p>
        </div>
        <div className="admin-head-actions">
          <Link href="/" target="_blank" className="btn btn-outline btn-sm">
            Saytni ko&apos;rish <AdminIcon name="external" size={16} />
          </Link>
        </div>
      </div>

      <div className="astats">
        <div className="astat">
          <span>Jami arizalar</span>
          <strong>{totalApps}</strong>
          <small>Barcha vaqtlar bo&apos;yicha</small>
        </div>
        <div className="astat astat--accent">
          <span>Yangi arizalar</span>
          <strong>{newApps}</strong>
          <small>Javob kutilmoqda</small>
        </div>
        <div className="astat">
          <span>Kelishilgan</span>
          <strong>{agreedApps}</strong>
          <small>Imtihoni belgilangan</small>
        </div>
        <div className="astat">
          <span>Demo videolar</span>
          <strong>{videoCount}</strong>
          <small>{activeVideo ? `Asosiy: ${activeVideo.title}` : 'Asosiy video tanlanmagan'}</small>
        </div>
      </div>

      {(!emailReady || !telegramReady) && (
        <div className="anote">
          <div>
            <strong>Bildirishnomalar to&apos;liq sozlanmagan</strong>
            <p>
              Arizalar panelga baribir tushadi. Yangi ariza haqida xabar kelishi uchun
              {!emailReady && ' email xizmatini (RESEND_API_KEY yoki SMTP) muhit o\'zgaruvchilarida'}
              {!emailReady && !telegramReady && ' va'}
              {!telegramReady && ' Telegram botni panel sozlamalarida'} yoqing.
            </p>
          </div>
          <Link href="/boshqaruv/sozlamalar" className="btn btn-outline btn-sm">
            Sozlamalarga o&apos;tish
          </Link>
        </div>
      )}

      <div className="adash-grid">
        <section className="acard">
          <div className="acard-head">
            <div>
              <h2>So&apos;nggi arizalar</h2>
              <p className="acard-sub">Oxirgi beshta murojaat</p>
            </div>
            <Link href="/boshqaruv/arizalar" className="btn btn-outline btn-sm">
              Barchasi
            </Link>
          </div>
          {recent.length === 0 ? (
            <div className="aempty">
              <strong>Hozircha ariza yo&apos;q</strong>
              <p>Saytdagi forma orqali kelgan arizalar shu yerda ko&apos;rinadi.</p>
            </div>
          ) : (
            <ul className="adash-apps">
              {recent.map((app) => (
                <li key={app.id}>
                  <Link href="/boshqaruv/arizalar" className="adash-app">
                    <div className="adash-app-main">
                      <strong>{app.school}</strong>
                      <span>
                        {app.name} · {app.topic}
                      </span>
                    </div>
                    <div className="adash-app-meta">
                      <span className={`astatus astatus--${app.status}`}>{statusLabel(app.status)}</span>
                      <small>{formatDateUz(app.created_at, { withTime: true })}</small>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="acard">
          <div className="acard-head">
            <div>
              <h2>Tezkor amallar</h2>
              <p className="acard-sub">Ko&apos;p ishlatiladigan bo&apos;limlar</p>
            </div>
          </div>
          <div className="aquick-list">
            {quick.map((q) => (
              <Link key={q.href} href={q.href} className="aquick">
                <span className="aquick-icon">
                  <AdminIcon name={q.icon} size={19} />
                </span>
                <span>
                  <strong>{q.label}</strong>
                  <small>{q.text}</small>
                </span>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <div className="ainfo-grid">
        <div className="acard ainfo-card">
          <span className="ainfo-label">Yangiliklar</span>
          <strong>{publishedNews} chop etilgan</strong>
          <small>{draftNews} qoralama</small>
        </div>
        <div className="acard ainfo-card">
          <span className="ainfo-label">Email xabarlari</span>
          <strong>{emailReady ? 'Sozlangan' : 'Sozlanmagan'}</strong>
          <small>{emailReady ? 'RESEND_API_KEY yoki SMTP muhitda mavjud' : 'Muhit o\'zgaruvchilarida kalit kiriting'}</small>
        </div>
        <div className="acard ainfo-card">
          <span className="ainfo-label">Telegram xabarlari</span>
          <strong>{telegramReady ? 'Sozlangan' : 'Sozlanmagan'}</strong>
          <small>{telegramReady ? 'Bot tokeni va chat ID saqlangan' : 'Sozlamalar bo\'limida botni ulang'}</small>
        </div>
      </div>
    </>
  );
}
