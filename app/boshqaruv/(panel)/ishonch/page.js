import TrustAdmin from '../../../../components/admin/TrustAdmin';
import { db } from '../../../../lib/db';

export const dynamic = 'force-dynamic';

export default function AdminTrustPage() {
  const reviews = db.prepare('SELECT * FROM reviews ORDER BY id DESC').all();
  const results = db.prepare('SELECT * FROM results ORDER BY held_on DESC, id DESC').all();
  return (
    <>
      <div className="admin-head">
        <div>
          <p className="admin-kicker">Ishonch</p>
          <h1>Mijozlar fikri va testlar</h1>
          <p>Bu bo&apos;limdagi yozuvlar saytda faqat haqiqiy va ommaga ochiq bo&apos;lsa chiqadi. Ro&apos;yxatlar bo&apos;sh bo&apos;lsa, saytdagi blok umuman ko&apos;rinmaydi.</p>
        </div>
      </div>
      <TrustAdmin initialReviews={reviews} initialResults={results} />
    </>
  );
}
