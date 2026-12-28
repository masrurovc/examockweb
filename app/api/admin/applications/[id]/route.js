import { NextResponse } from 'next/server';
import { db } from '../../../../../lib/db';
import { APPLICATION_STATUSES } from '../../../../../lib/defaults';
import { requireAdminApi, readJson, cleanString, badRequest } from '../../../../../lib/adminApi';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const STATUS_VALUES = APPLICATION_STATUSES.map((s) => s.value);

export async function PATCH(request, { params }) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const { id } = await params;
  const appId = Number(id);
  if (!Number.isInteger(appId)) return badRequest('Ariza topilmadi.', 404);
  const existing = db.prepare('SELECT * FROM applications WHERE id = ?').get(appId);
  if (!existing) return badRequest('Ariza topilmadi.', 404);

  const { data, error } = await readJson(request);
  if (error) return badRequest('So\'rov noto\'g\'ri.');
  const status = data.status !== undefined ? String(data.status) : existing.status;
  if (!STATUS_VALUES.includes(status)) return badRequest('Holat noto\'g\'ri.');
  const adminNote = data.admin_note !== undefined ? cleanString(data.admin_note, 3000) : existing.admin_note;
  const now = new Date().toISOString();
  db.prepare('UPDATE applications SET status = ?, admin_note = ?, updated_at = ? WHERE id = ?').run(status, adminNote, now, appId);
  const updated = db.prepare('SELECT * FROM applications WHERE id = ?').get(appId);
  return NextResponse.json({ ok: true, application: updated });
}
