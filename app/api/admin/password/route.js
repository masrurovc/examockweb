import { NextResponse } from 'next/server';
import { db, hashPassword, verifyPassword } from '../../../../lib/db';
import {
  SESSION_COOKIE,
  sessionCookieOptions,
  createSession,
  checkSameOrigin,
} from '../../../../lib/auth';
import { requireAdminApi, readJson, badRequest } from '../../../../lib/adminApi';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
  if (!checkSameOrigin(request)) return badRequest('Ruxsat etilmagan so\'rov.', 403);
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const { data, error } = await readJson(request);
  if (error) return badRequest('So\'rov noto\'g\'ri.');
  const current = String(data.current || '');
  const password = String(data.password || '');
  const confirm = String(data.confirm || '');
  const user = db.prepare('SELECT * FROM admin_users WHERE id = ?').get(auth.user.id);
  if (!user) return badRequest('Administrator topilmadi.', 404);
  if (!verifyPassword(current, user.password_hash)) return badRequest('Hozirgi parol noto\'g\'ri.');
  if (password.length < 10) return badRequest('Yangi parol kamida 10 belgidan iborat bo\'lsin.');
  if (password.length > 200) return badRequest('Parol juda uzun.');
  if (password === current) return badRequest('Yangi parol hozirgi paroldan farq qilsin.');
  if (password !== confirm) return badRequest('Yangi parollar bir xil emas.');
  if (password.toLowerCase() === user.username.toLowerCase()) return badRequest('Parol loginga o\'xshamasligi kerak.');

  const now = new Date().toISOString();
  db.transaction(() => {
    db.prepare('UPDATE admin_users SET password_hash = ?, updated_at = ? WHERE id = ?').run(hashPassword(password), now, user.id);
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);
  })();

  const session = createSession(user.id);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, session.token, sessionCookieOptions(7 * 24 * 60 * 60));
  return res;
}
