import { NextResponse } from 'next/server';
import { getAdminUser, checkSameOrigin } from './auth';

export async function requireAdminApi(request) {
  if (request && !checkSameOrigin(request)) {
    return { error: NextResponse.json({ error: 'Ruxsat etilmagan so\'rov.' }, { status: 403 }) };
  }
  const user = await getAdminUser();
  if (!user) {
    return { error: NextResponse.json({ error: 'Avval panelga kiring.' }, { status: 401 }) };
  }
  return { user };
}

export function badRequest(message, status = 400, extra = {}) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export async function readJson(request, maxBytes = 200_000) {
  const text = await request.text();
  if (text.length > maxBytes) return { error: 'too_large' };
  try {
    return { data: JSON.parse(text || '{}') };
  } catch {
    return { error: 'invalid_json' };
  }
}

export function cleanString(value, max = 500) {
  return String(value ?? '').trim().slice(0, max);
}

export function isValidHttpUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidMediaUrl(value) {
  const s = String(value || '').trim();
  if (!s) return true;
  return /^\/api\/media\/[a-zA-Z0-9._-]+$/.test(s) || /^\/demo\/[a-zA-Z0-9._-]+$/.test(s) || /^\/brand\/[a-zA-Z0-9._-]+$/.test(s);
}
