import { NextResponse } from 'next/server';
import { db } from '../../../../../lib/db';
import { requireAdminApi, readJson, cleanString, badRequest } from '../../../../../lib/adminApi';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(request, { params }) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const { id } = await params;
  const reviewId = Number(id);
  const existing = db.prepare('SELECT * FROM reviews WHERE id = ?').get(reviewId);
  if (!existing) return badRequest('Fikr topilmadi.', 404);
  const { data, error } = await readJson(request);
  if (error) return badRequest('So\'rov noto\'g\'ri.');
  const author = data.author !== undefined ? cleanString(data.author, 140) : existing.author;
  const role = data.role !== undefined ? cleanString(data.role, 140) : existing.role;
  const school = data.school !== undefined ? cleanString(data.school, 180) : existing.school;
  const text = data.text !== undefined ? cleanString(data.text, 2400) : existing.text;
  const published = data.published !== undefined ? (data.published ? 1 : 0) : existing.published;
  if (author.length < 2) return badRequest('Muallif ismini kiriting.');
  if (text.length < 10) return badRequest('Fikr matnini kiriting.');
  db.prepare('UPDATE reviews SET author = ?, role = ?, school = ?, text = ?, published = ? WHERE id = ?').run(
    author,
    role,
    school,
    text,
    published,
    reviewId
  );
  return NextResponse.json({ ok: true, review: db.prepare('SELECT * FROM reviews WHERE id = ?').get(reviewId) });
}

export async function DELETE(request, { params }) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const { id } = await params;
  db.prepare('DELETE FROM reviews WHERE id = ?').run(Number(id));
  return NextResponse.json({ ok: true });
}
