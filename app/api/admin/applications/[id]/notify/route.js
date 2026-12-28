import { NextResponse } from 'next/server';
import { db } from '../../../../../../lib/db';
import { notifyNewApplication, getNotificationSummary as summaryOf } from '../../../../../../lib/notify';
import { requireAdminApi, badRequest } from '../../../../../../lib/adminApi';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request, { params }) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const { id } = await params;
  const appId = Number(id);
  if (!Number.isInteger(appId)) return badRequest('Ariza topilmadi.', 404);
  const app = db.prepare('SELECT * FROM applications WHERE id = ?').get(appId);
  if (!app) return badRequest('Ariza topilmadi.', 404);
  const results = await notifyNewApplication(app);
  return NextResponse.json({ ok: true, results, notifications: summaryOf(appId) });
}
