import { NextResponse } from 'next/server';
import { db, getCustomPages, getCustomPageById } from '../../../../lib/db';
import { requireAdminApi, readJson, badRequest } from '../../../../lib/adminApi';
import { isValidSlug, sanitizeBlocks, sanitizeTitles, sanitizePageSeo } from '../../../../lib/pages';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  return NextResponse.json({ pages: getCustomPages() });
}

export async function POST(request) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const { data, error } = await readJson(request, 600_000);
  if (error) return badRequest('So\'rov hajmi juda katta yoki noto\'g\'ri.');

  const slug = String(data.slug || '').trim().toLowerCase();
  if (!slug) return badRequest('Sahifa manzili (slug) ni kiriting.');
  if (!isValidSlug(slug)) {
    return badRequest('Slug faqat kichik lotin harflari, raqamlar va chiziqchadan iborat bo\'lsin (2–60 belgi). Band manzilni tanlamang.');
  }
  const exists = db.prepare('SELECT id FROM pages WHERE slug = ?').get(slug);
  if (exists) return badRequest('Bu slug allaqachon band. Boshqa manzil tanlang.');

  const status = data.status === 'draft' ? 'draft' : 'published';
  const titles = sanitizeTitles(data.titles);
  const seo = sanitizePageSeo(data.seo);
  const blocks = sanitizeBlocks(data.blocks);
  const navEnabled = data.nav_enabled ? 1 : 0;
  const navOrder = Number.isFinite(Number(data.nav_order)) ? Math.max(0, Math.min(999, Math.round(Number(data.nav_order)))) : 0;

  if (!titles.uz.trim()) return badRequest('Sahifa nomini (o\'zbekcha) kiriting.');

  const now = new Date().toISOString();
  const info = db
    .prepare(
      `INSERT INTO pages (slug, status, nav_enabled, nav_order, titles, seo, blocks, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(slug, status, navEnabled, navOrder, JSON.stringify(titles), JSON.stringify(seo), JSON.stringify(blocks), now, now);

  return NextResponse.json({ ok: true, page: getCustomPageById(info.lastInsertRowid) });
}
