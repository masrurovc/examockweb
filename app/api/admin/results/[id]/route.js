import { NextResponse } from 'next/server';
import { db } from '../../../../../lib/db';
import { requireAdminApi, readJson, cleanString, badRequest } from '../../../../../lib/adminApi';
import { normalizeUzDate } from '../../../../../lib/utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(request, { params }) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const { id } = await params;
  const resultId = Number(id);
  const existing = db.prepare('SELECT * FROM results WHERE id = ?').get(resultId);
  if (!existing) return badRequest('Yozuv topilmadi.', 404);
  const { data, error } = await readJson(request);
  if (error) return badRequest('So\'rov noto\'g\'ri.');
  const title = data.title !== undefined ? cleanString(data.title, 200) : existing.title;
  const school = data.school !== undefined ? cleanString(data.school, 200) : existing.school;
  const heldOn = data.heldOn !== undefined ? normalizeUzDate(data.heldOn) : existing.held_on;
  const note = data.note !== undefined ? cleanString(data.note, 1200) : existing.note;
  const published = data.published !== undefined ? (data.published ? 1 : 0) : existing.published;
  let students = existing.students;
  if (data.students !== undefined) {
    if (data.students === '' || data.students === null) students = null;
    else {
      const n = Number(data.students);
      if (!Number.isInteger(n) || n < 1 || n > 100000) return badRequest('O\'quvchilar sonini to\'g\'ri kiriting.');
      students = n;
    }
  }
  if (title.length < 3) return badRequest('Test nomini kiriting.');
  db.prepare('UPDATE results SET title = ?, school = ?, held_on = ?, students = ?, note = ?, published = ? WHERE id = ?').run(
    title,
    school,
    heldOn,
    students,
    note,
    published,
    resultId
  );
  return NextResponse.json({ ok: true, result: db.prepare('SELECT * FROM results WHERE id = ?').get(resultId) });
}

export async function DELETE(request, { params }) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const { id } = await params;
  db.prepare('DELETE FROM results WHERE id = ?').run(Number(id));
  return NextResponse.json({ ok: true });
}
