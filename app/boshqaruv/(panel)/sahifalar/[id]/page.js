import { notFound } from 'next/navigation';
import PageBuilder from '../../../../../components/admin/PageBuilder';
import { getCustomPageById } from '../../../../../lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminEditPage({ params }) {
  const { id } = await params;
  const page = getCustomPageById(id);
  if (!page) notFound();
  return (
    <>
      <div className="admin-head">
        <div>
          <p className="admin-kicker">Sahifalar</p>
          <h1>{page.titles?.uz || 'Sahifani tahrirlash'}</h1>
          <p>Manzil: <code>/{page.slug}</code></p>
        </div>
      </div>
      <PageBuilder page={page} />
    </>
  );
}
