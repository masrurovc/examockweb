import AdminShell from '../../../components/admin/AdminShell';
import { requireAdmin } from '../../../lib/auth';
import { db } from '../../../lib/db';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Boshqaruv paneli',
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminPanelLayout({ children }) {
  const user = await requireAdmin();
  const newCount = db.prepare("SELECT COUNT(*) AS c FROM applications WHERE status = 'yangi'").get().c;
  return (
    <AdminShell user={user} newCount={newCount}>
      {children}
    </AdminShell>
  );
}
