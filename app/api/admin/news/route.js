import { NextResponse } from 'next/server';
import { db, parseNewsI18n } from '../../../../lib/db';
import { requireAdminApi, readJson, cleanString, isValidMediaUrl, badRequest } from '../../../../lib/adminApi';
import { sanitizeNewsI18n } from '../../../../lib/contentSanitize';
import { slugify } from '../../../../lib/utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function uniqueSlug(base, excludeId = null) {
  let slug = slugify(base);
  let n = 1;
  while (true) {
    const row = excludeId
      ? db.prepare('SELECT id FROM news WHERE slug = ? AND id != ?').get(slug, excludeId)
      : db.prepare('SELECT id FROM news WHERE slug = ?').get(slug);
    if (!row) return slug;
    n += 1;
    slug = `${slugify(base)}-${n}`;
  }
}

export async function POST(request) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const { data, error } = await readJson(request, 120_000);
  if (error) return badRequest('So\'rov juda katta yoki noto\'g\'ri.');

  const title = cleanString(data.title, 200);
  const excerpt = cleanString(data.excerpt, 700);
  const content = cleanString(data.content, 60_000);
  const coverImage = cleanString(data.coverImage, 300);
  const status = data.status === 'published' ? 'published' : 'draft';
  const seoTitle = cleanString(data.seoTitle, 200);
  const seoDescription = cleanString(data.seoDescription, 500);
  const i18n = sanitizeNewsI18n(data.i18n);
  if (title.length < 3) return badRequest('Sarlavhani kiriting (kamida 3 belgi).');
  if (status === 'published' && content.length < 20) return badRequest('Chop etish uchun maqola matnini yozing.');
  if (coverImage && !isValidMediaUrl(coverImage)) return badRequest('Muqova rasmi noto\'g\'ri.');
  const slug = uniqueSlug(data.slug ? `${data.slug}` : title);
  const now = new Date().toISOString();
  const publishedAt = status === 'published' ? now : null;
  const res = db
    .prepare(
      `INSERT INTO news (title, slug, excerpt, content, cover_image, status, published_at, seo_title, seo_description, i18n, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(title, slug, excerpt, content, coverImage, status, publishedAt, seoTitle, seoDescription, JSON.stringify(i18n), now, now);
  const news = db.prepare('SELECT * FROM news WHERE id = ?').get(Number(res.lastInsertRowid));
  return NextResponse.json({ ok: true, news: { ...news, i18n: parseNewsI18n(news) } }, { status: 201 });
}
