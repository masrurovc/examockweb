import ApplicationsClient from '../../../../components/admin/ApplicationsClient';
import { db } from '../../../../lib/db';

export const dynamic = 'force-dynamic';

export default function AdminApplicationsPage() {
  const apps = db.prepare('SELECT * FROM applications ORDER BY id DESC').all();
  const latest = db
    .prepare(
      `SELECT n.* FROM notifications n
       JOIN (SELECT MAX(id) AS id FROM notifications GROUP BY application_id, channel) m ON n.id = m.id`
    )
    .all();
  const byApp = new Map();
  for (const n of latest) {
    if (!byApp.has(n.application_id)) byApp.set(n.application_id, []);
    byApp.get(n.application_id).push(n);
  }
  const data = apps.map((a) => ({ ...a, notifications: byApp.get(a.id) || [] }));

  return (
    <>
      <div className="admin-head">
        <div>
          <p className="admin-kicker">Murojaatlar</p>
          <h1>Arizalar</h1>
          <p>Sayt formasidan kelgan barcha arizalar. Holatni belgilang, ichki izoh qoldiring va Excel&apos;ga yuklab oling.</p>
        </div>
      </div>
      <ApplicationsClient initialApps={data} />
    </>
  );
}
