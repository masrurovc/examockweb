import { NextResponse } from 'next/server';
import { db } from '../../../../lib/db';
import { requireAdminApi, readJson, cleanString, badRequest } from '../../../../lib/adminApi';
import { normalizeUzDate } from '../../../../lib/utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const { data, error } = await readJson(request);
  if (error) return badRequest('So\'rov noto\'g\'ri.');
  const title = cleanString(data.title, 200);
  const school = cleanString(data.school, 200);
  const heldOn = normalizeUzDate(data.heldOn);
  const note = cleanString(data.note, 1200);
  let students = null;
  if (data.students !== '' && data.students !== null && data.students !== undefined) {
    const n = Number(data.students);
    if (!Number.isInteger(n) || n < 1 || n > 100000) return badRequest('O\'quvchilar sonini to\'g\'ri kiriting.');
    students = n;
  }
  if (title.length < 3) return badRequest('Test nomini kiriting.');
  const res = db
    .prepare('INSERT INTO results (title, school, held_on, students, note, published, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)')
    .run(title, school, heldOn, students, note, new Date().toISOString());
  return NextResponse.json({ ok: true, result: db.prepare('SELECT * FROM results WHERE id = ?').get(Number(res.lastInsertRowid)) }, { status: 201 });
}
