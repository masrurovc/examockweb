import { NextResponse } from 'next/server';
import { db } from '../../../../lib/db';
import { requireAdminApi, readJson, cleanString, badRequest } from '../../../../lib/adminApi';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const { data, error } = await readJson(request);
  if (error) return badRequest('So\'rov noto\'g\'ri.');
  const author = cleanString(data.author, 140);
  const role = cleanString(data.role, 140);
  const school = cleanString(data.school, 180);
  const text = cleanString(data.text, 2400);
  if (author.length < 2) return badRequest('Muallif ismini kiriting.');
  if (text.length < 10) return badRequest('Fikr matnini kiriting.');
  const res = db
    .prepare('INSERT INTO reviews (author, role, school, text, published, created_at) VALUES (?, ?, ?, ?, 1, ?)')
    .run(author, role, school, text, new Date().toISOString());
  return NextResponse.json({ ok: true, review: db.prepare('SELECT * FROM reviews WHERE id = ?').get(Number(res.lastInsertRowid)) }, { status: 201 });
}
