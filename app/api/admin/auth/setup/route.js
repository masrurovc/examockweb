import { NextResponse } from 'next/server';
import { db, getAdminCount, hashPassword } from '../../../../../lib/db';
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
      { error: 'Juda ko\'p urinish. 15 daqiqadan keyin qayta urinib ko\'ring.', retryAfter: guard.retryAfter },
      { status: 429, headers: { 'Retry-After': String(guard.retryAfter) } }
    );
  }
  if (getAdminCount() > 0) {
    return NextResponse.json({ error: 'Administrator allaqachon o\'rnatilgan. Kirish sahifasidan foydalaning.' }, { status: 409 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'So\'rov noto\'g\'ri.' }, { status: 400 });
  }
  const username = String(body.username || '').trim().toLowerCase();
  const password = String(body.password || '');
  const confirm = String(body.confirm || '');

  if (!/^[a-z0-9_.-]{3,32}$/.test(username)) {
    return NextResponse.json({ error: 'Login 3–32 belgidan iborat bo\'lsin: kichik lotin harflari, raqamlar, nuqta, chiziqcha.' }, { status: 422 });
  }
  if (password.length < 10) {
    return NextResponse.json({ error: 'Parol kamida 10 belgidan iborat bo\'lsin.' }, { status: 422 });
  }
  if (password.length > 200) {
    return NextResponse.json({ error: 'Parol juda uzun.' }, { status: 422 });
  }
  if (password !== confirm) {
    return NextResponse.json({ error: 'Parollar bir xil emas.' }, { status: 422 });
  }
  if (password.toLowerCase() === username.toLowerCase() || ['1234567890', 'password12', 'examock123'].includes(password.toLowerCase())) {
    return NextResponse.json({ error: 'Bu parol juda oddiy. Kuchliroq parol tanlang.' }, { status: 422 });
  }

  try {
    const nowIso = new Date().toISOString();
    const result = db
      .prepare('INSERT INTO admin_users (username, password_hash, created_at, updated_at) VALUES (?, ?, ?, ?)')
      .run(username, hashPassword(password), nowIso, nowIso);
    const session = createSession(Number(result.lastInsertRowid));
    clearLoginFailures(ip);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, session.token, sessionCookieOptions(7 * 24 * 60 * 60));
    return res;
  } catch (err) {
    if (String(err?.code || '').includes('UNIQUE')) {
      recordLoginFailure(ip);
      return NextResponse.json({ error: 'Bu login band. Boshqa login tanlang.' }, { status: 409 });
    }
    console.error('Setup failed', err);
    return NextResponse.json({ error: 'Administratorni yaratib bo\'lmadi.' }, { status: 500 });
  }
}
