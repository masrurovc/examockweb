import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from './db';
import { SITE_URL } from './defaults';

export const SESSION_COOKIE = 'examock_admin';
const SESSION_DAYS = 7;

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function getClientIp(req) {
  const fwd = req?.headers?.get?.('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  const real = req?.headers?.get?.('x-real-ip');
  if (real) return real.trim();
  return 'local';
}

export function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  const expires = now + SESSION_DAYS * 24 * 60 * 60 * 1000;
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(now);
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)').run(
    hashToken(token),
    userId,
    expires,
    now
  );
  return { token, expires };
}

export function getSessionUser(token) {
  if (!token) return null;
  const row = db
    .prepare(
      `SELECT u.id, u.username, s.expires_at FROM sessions s JOIN admin_users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?`
    )
    .get(hashToken(token), Date.now());
  return row || null;
}

export function destroySession(token) {
  if (!token) return;
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token));
}

export async function getAdminUser() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  return getSessionUser(token);
}

export async function requireAdmin() {
  const user = await getAdminUser();
  if (!user) redirect('/boshqaruv/kirish');
  return user;
}

export function sessionCookieOptions(maxAge) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge,
  };
}

export function checkSameOrigin(req) {
  // Brauzer yuboradigan Sec-Fetch-Site sarlavhasi boshqa saytdan kelgan
  // so'rovlarni ishonchli ajratadi (reverse proxy host ni o'zgartirsa ham).
  const secFetch = String(req.headers.get('sec-fetch-site') || '').toLowerCase();
  if (secFetch === 'cross-site') return false;

  const origin = req.headers.get('origin');
  if (!origin) return true;

  let originUrl;
  try {
    originUrl = new URL(origin);
  } catch {
    return false;
  }

  const candidates = [
    req.headers.get('x-forwarded-host'),
    req.headers.get('host'),
    SITE_URL ? new URL(SITE_URL).host : '',
  ].filter(Boolean);

  for (const candidate of candidates) {
    try {
      const host = new URL(candidate.includes('://') ? candidate : `http://${candidate}`).host;
      if (host === originUrl.host) return true;
    } catch {
      // noto'g'ri host qiymati — keyingi tekshiruvga o'tamiz
    }
  }

  // Bir xil origin dan kelgan brauzer so'rovi (proxy host ni yashirgan holat).
  if (secFetch === 'same-origin') return true;

  const referer = req.headers.get('referer');
  if (referer) {
    try {
      if (new URL(referer).host === originUrl.host) return true;
    } catch {
      // referer noto'g'ri
    }
  }

  return false;
}

export function guardLogin(ip) {
  const now = Date.now();
  const row = db.prepare('SELECT * FROM login_guard WHERE ip = ?').get(ip);
  if (row && row.locked_until > now) {
    return { blocked: true, retryAfter: Math.ceil((row.locked_until - now) / 1000) };
  }
  return { blocked: false };
}

export function recordLoginFailure(ip) {
  const now = Date.now();
  const row = db.prepare('SELECT * FROM login_guard WHERE ip = ?').get(ip);
  const windowMs = 15 * 60 * 1000;
  let failures = 1;
  if (row && now - row.updated_at < windowMs) failures = row.failures + 1;
  let lockedUntil = 0;
  if (failures >= 5) lockedUntil = now + windowMs;
  if (row) {
    db.prepare('UPDATE login_guard SET failures = ?, locked_until = ?, updated_at = ? WHERE ip = ?').run(
      failures,
      lockedUntil,
      now,
      ip
    );
  } else {
    db.prepare('INSERT INTO login_guard (ip, failures, locked_until, updated_at) VALUES (?, ?, ?, ?)').run(
      failures,
      lockedUntil,
      now,
      ip
    );
  }
  return { failures, locked: lockedUntil > 0 };
}

export function clearLoginFailures(ip) {
  db.prepare('DELETE FROM login_guard WHERE ip = ?').run(ip);
}
