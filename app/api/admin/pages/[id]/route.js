import { NextResponse } from 'next/server';
import { db, getCustomPageById } from '../../../../../lib/db';
import { requireAdminApi, readJson, badRequest } from '../../../../../lib/adminApi';
import { isValidSlug, sanitizeBlocks, sanitizeTitles, sanitizePageSeo } from '../../../../../lib/pages';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const { id } = await params;
  const page = getCustomPageById(id);
  if (!page) return badRequest('Sahifa topilmadi.', 404);
  return NextResponse.json({ page });
}

export async function PUT(request, { params }) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const { id } = await params;
  const current = getCustomPageById(id);
  if (!current) return badRequest('Sahifa topilmadi.', 404);

  const { data, error } = await readJson(request, 600_000);
  if (error) return badRequest('So\'rov hajmi juda katta yoki noto\'g\'ri.');

  const slug = String(data.slug ?? current.slug).trim().toLowerCase();
  if (!isValidSlug(slug)) {
    return badRequest('Slug faqat kichik lotin harflari, raqamlar va chiziqchadan iborat bo\'lsin (2–60 belgi). Band manzilni tanlamang.');
  }
  const clash = db.prepare('SELECT id FROM pages WHERE slug = ? AND id != ?').get(slug, current.id);
  if (clash) return badRequest('Bu slug allaqachon band. Boshqa manzil tanlang.');

  const status = data.status === 'draft' ? 'draft' : 'published';
  const titles = data.titles !== undefined ? sanitizeTitles(data.titles) : current.titles;
  const seo = data.seo !== undefined ? sanitizePageSeo(data.seo) : current.seo;
  const blocks = data.blocks !== undefined ? sanitizeBlocks(data.blocks) : current.blocks;
  const navEnabled = data.nav_enabled !== undefined ? (data.nav_enabled ? 1 : 0) : current.nav_enabled;
  const navOrder = data.nav_order !== undefined && Number.isFinite(Number(data.nav_order))
    ? Math.max(0, Math.min(999, Math.round(Number(data.nav_order))))
    : current.nav_order;

  if (!String(titles.uz || '').trim()) return badRequest('Sahifa nomini (o\'zbekcha) kiriting.');

  db.prepare(
    `UPDATE pages SET slug = ?, status = ?, nav_enabled = ?, nav_order = ?, titles = ?, seo = ?, blocks = ?, updated_at = ? WHERE id = ?`
  ).run(slug, status, navEnabled, navOrder, JSON.stringify(titles), JSON.stringify(seo), JSON.stringify(blocks), new Date().toISOString(), current.id);

  return NextResponse.json({ ok: true, page: getCustomPageById(current.id) });
}

export async function DELETE(request, { params }) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const { id } = await params;
  const current = getCustomPageById(id);
  if (!current) return badRequest('Sahifa topilmadi.', 404);
  db.prepare('DELETE FROM pages WHERE id = ?').run(current.id);
  return NextResponse.json({ ok: true });
}
