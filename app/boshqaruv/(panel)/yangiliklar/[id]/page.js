import { notFound } from 'next/navigation';
import NewsEditor from '../../../../../components/admin/NewsEditor';
import { db, parseNewsI18n } from '../../../../../lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminNewsEditPage({ params }) {
  const { id } = await params;
  const newsId = Number(id);
  if (!Number.isInteger(newsId)) notFound();
  const news = db.prepare('SELECT * FROM news WHERE id = ?').get(newsId);
  if (!news) notFound();
  return <NewsEditor initial={{ ...news, i18n: parseNewsI18n(news) }} />;
}
