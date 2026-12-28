import { NextResponse } from 'next/server';
import { db, parseNewsI18n } from '../../../../../lib/db';
import { requireAdminApi, readJson, cleanString, isValidMediaUrl, badRequest } from '../../../../../lib/adminApi';
import { sanitizeNewsI18n } from '../../../../../lib/contentSanitize';
import { slugify } from '../../../../../lib/utils';
import { deleteUploadByUrl } from '../../../../../lib/media';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function uniqueSlug(base, excludeId) {
  let slug = slugify(base);
  let n = 1;
  while (true) {
    const row = db.prepare('SELECT id FROM news WHERE slug = ? AND id != ?').get(slug, excludeId);
    if (!row) return slug;
    n += 1;
    slug = `${slugify(base)}-${n}`;
  }
}

export async function PATCH(request, { params }) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const { id } = await params;
  const newsId = Number(id);
  const existing = db.prepare('SELECT * FROM news WHERE id = ?').get(newsId);
  if (!existing) return badRequest('Yangilik topilmadi.', 404);
  const { data, error } = await readJson(request, 120_000);
  if (error) return badRequest('So\'rov juda katta yoki noto\'g\'ri.');

  const title = data.title !== undefined ? cleanString(data.title, 200) : existing.title;
  const excerpt = data.excerpt !== undefined ? cleanString(data.excerpt, 700) : existing.excerpt;
  const content = data.content !== undefined ? cleanString(data.content, 60_000) : existing.content;
  const coverImage = data.coverImage !== undefined ? cleanString(data.coverImage, 300) : existing.cover_image;
  const status = data.status !== undefined ? (data.status === 'published' ? 'published' : 'draft') : existing.status;
  const seoTitle = data.seoTitle !== undefined ? cleanString(data.seoTitle, 200) : existing.seo_title;
  const seoDescription = data.seoDescription !== undefined ? cleanString(data.seoDescription, 500) : existing.seo_description;
  const slug = data.slug !== undefined && cleanString(data.slug, 120) ? uniqueSlug(data.slug, newsId) : existing.slug;
  const existingI18n = parseNewsI18n(existing);
  const i18n = data.i18n !== undefined ? sanitizeNewsI18n(data.i18n, existingI18n) : existingI18n;

  if (title.length < 3) return badRequest('Sarlavhani kiriting (kamida 3 belgi).');
  if (status === 'published' && content.length < 20) return badRequest('Chop etish uchun maqola matnini yozing.');
  for (const loc of ['ru', 'en']) {
    const row = i18n[loc];
    const hasAny = row.title || row.content || row.excerpt || row.seoTitle || row.seoDescription;
    if (!hasAny) continue;
    if (row.title.length < 3) return badRequest(`${loc === 'ru' ? 'Ruscha' : 'Inglizcha'} sarlavhani to'liq kiriting yoki barcha maydonlarni bo'sh qoldiring.`);
    if (row.content.length < 20) return badRequest(`${loc === 'ru' ? 'Ruscha' : 'Inglizcha'} maqola matnini yozing (kamida 20 belgi) yoki barcha maydonlarni bo'sh qoldiring.`);
  }
  if (coverImage && !isValidMediaUrl(coverImage)) return badRequest('Muqova rasmi noto\'g\'ri.');

  const oldCover = existing.cover_image;
  const now = new Date().toISOString();
  const publishedAt = status === 'published' ? existing.published_at || now : existing.published_at;
  db.prepare(
    `UPDATE news SET title = ?, slug = ?, excerpt = ?, content = ?, cover_image = ?, status = ?, published_at = ?, seo_title = ?, seo_description = ?, i18n = ?, updated_at = ? WHERE id = ?`
  ).run(title, slug, excerpt, content, coverImage, status, publishedAt, seoTitle, seoDescription, JSON.stringify(i18n), now, newsId);
  if (oldCover && oldCover !== coverImage) deleteUploadByUrl(oldCover);
  const news = db.prepare('SELECT * FROM news WHERE id = ?').get(newsId);
  return NextResponse.json({ ok: true, news: { ...news, i18n: parseNewsI18n(news) } });
}

export async function DELETE(request, { params }) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const { id } = await params;
  const newsId = Number(id);
  const existing = db.prepare('SELECT * FROM news WHERE id = ?').get(newsId);
  if (!existing) return badRequest('Yangilik topilmadi.', 404);
  db.prepare('DELETE FROM news WHERE id = ?').run(newsId);
  if (existing.cover_image) deleteUploadByUrl(existing.cover_image);
  return NextResponse.json({ ok: true });
}
