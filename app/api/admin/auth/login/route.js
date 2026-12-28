import { NextResponse } from 'next/server';
import { getAdminByUsername, verifyPassword } from '../../../../../lib/db';
import {
  SESSION_COOKIE,
  sessionCookieOptions,
  createSession,
  guardLogin,
  recordLoginFailure,
  clearLoginFailures,
  getClientIp,
  checkSameOrigin,
} from '../../../../../lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
  if (!checkSameOrigin(request)) return NextResponse.json({ error: 'Ruxsat etilmagan so\'rov.' }, { status: 403 });
  const ip = getClientIp(request);
  const guard = guardLogin(ip);
  if (guard.blocked) {
    return NextResponse.json(
      { error: 'Juda ko\'p noto\'g\'ri urinish. 15 daqiqadan keyin qayta urinib ko\'ring.', retryAfter: guard.retryAfter },
      { status: 429, headers: { 'Retry-After': String(guard.retryAfter) } }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'So\'rov noto\'g\'ri.' }, { status: 400 });
  }
  const username = String(body.username || '').trim().toLowerCase();
  const password = String(body.password || '');
  const user = getAdminByUsername(username);
  const valid = user ? verifyPassword(password, user.password_hash) : false;

  if (!valid) {
    const state = recordLoginFailure(ip);
    if (state.locked) {
      return NextResponse.json(
        { error: '5 marta noto\'g\'ri urinish. Kirish 15 daqiqaga vaqtincha bloklandi.', retryAfter: 900 },
        { status: 429, headers: { 'Retry-After': '900' } }
      );
    }
    return NextResponse.json(
      { error: `Login yoki parol noto\'g\'ri. Qolgan urinish: ${Math.max(0, 5 - state.failures)}.` },
      { status: 401 }
    );
  }

  clearLoginFailures(ip);
  const session = createSession(user.id);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, session.token, sessionCookieOptions(7 * 24 * 60 * 60));
  return res;
}
