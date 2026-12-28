import Link from 'next/link';
import PagesList from '../../../../components/admin/PagesList';
import { getCustomPages } from '../../../../lib/db';

export const dynamic = 'force-dynamic';

export default function AdminPagesPage() {
  return (
    <>
      <div className="admin-head">
        <div>
          <p className="admin-kicker">Sahifalar</p>
          <h1>Maxsus sahifalar</h1>
          <p>
            Yangi sahifa yarating, unga nom bering va slug tanlang. Konstruktorda bloklarni qo&apos;shib, Figma kabi
            erkin joylashtiring: sarlavha, matn, rasm, kartochka, galereya, video, savol-javob, tugma va forma. Menyuga
            qo&apos;shsangiz, sayt navbarida alohida tugma bo&apos;lib chiqadi.
          </p>
        </div>
        <div className="admin-head-actions">
          <Link href="/boshqaruv/sahifalar/yangi" className="btn btn-primary">
            + Yangi sahifa
          </Link>
        </div>
      </div>
      <PagesList initialPages={getCustomPages()} />
    </>
  );
}
