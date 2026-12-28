import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';
import { notifyNewApplication } from '../../../lib/notify';
import { APPLICATION_TOPICS, APPLICATION_FORMATS } from '../../../lib/defaults';
import { isValidUzPhone, formatPhoneUz } from '../../../lib/utils';
import { getClientIp } from '../../../lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function jsonError(message, status = 400, errors) {
  return NextResponse.json({ ok: false, error: message, ...(errors ? { errors } : {}) }, { status });
}

export async function POST(request) {
  const contentType = request.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return jsonError('So\'rov formati noto\'g\'ri.', 415);
  }
  let raw;
  try {
    raw = await request.text();
  } catch {
    return jsonError('So\'rovni o\'qib bo\'lmadi.', 400);
  }
  if (raw.length > 30_000) return jsonError('So\'rov hajmi juda katta.', 413);

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return jsonError('So\'rov matni noto\'g\'ri.', 400);
  }
  if (!body || typeof body !== 'object') return jsonError('So\'rov matni noto\'g\'ri.', 400);

  // Spam qopqoni: bots to'ldiradigan yashirin maydon.
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return NextResponse.json({ ok: true, id: null });
  }

  const ip = getClientIp(request);
  const now = Date.now();
  db.prepare('DELETE FROM submit_log WHERE created_at < ?').run(now - 24 * 60 * 60 * 1000);
  const recent = db.prepare('SELECT COUNT(*) AS c FROM submit_log WHERE ip = ? AND created_at > ?').get(ip, now - WINDOW_MS).c;
  if (recent >= MAX_PER_WINDOW) {
    return jsonError('Juda ko\'p ariza yuborildi. Iltimos, 10 daqiqadan keyin qayta urinib ko\'ring yoki qo\'ng\'iroq qiling.', 429);
  }

  const errors = {};
  const topic = APPLICATION_TOPICS.includes(body.topic) ? body.topic : APPLICATION_TOPICS[0];
  const school = String(body.school ?? '').trim().replace(/\s+/g, ' ');
  const district = String(body.district ?? '').trim().replace(/\s+/g, ' ');
  const name = String(body.name ?? '').trim().replace(/\s+/g, ' ');
  const phoneRaw = String(body.phone ?? '').trim();
  const format = APPLICATION_FORMATS.includes(body.format) ? body.format : '';
  const subjects = String(body.subjects ?? '').trim().replace(/\s+/g, ' ');
  const comment = String(body.comment ?? '').trim();
  const consent = body.consent === true;

  if (school.length < 2) errors.school = 'Maktab nomini yozing.';
  if (school.length > 160) errors.school = 'Maktab nomi juda uzun.';
  if (district.length > 120) errors.district = 'Tuman nomi juda uzun.';
  if (name.length < 2) errors.name = 'Ismingizni yozing.';
  if (name.length > 120) errors.name = 'Ism juda uzun.';
  if (!isValidUzPhone(phoneRaw)) errors.phone = 'Raqam +998 XX XXX XX XX ko\'rinishida bo\'lsin.';
  if (subjects.length > 200) errors.subjects = 'Fanlar ro\'yxati juda uzun.';
  if (comment.length > 1200) errors.comment = 'Izoh 1200 belgidan oshmasligi kerak.';
  if (!consent) errors.consent = 'Davom etish uchun rozilik belgisini qo\'ying.';

  let students = null;
  if (body.students !== '' && body.students !== null && body.students !== undefined) {
    const n = Number(body.students);
    if (!Number.isInteger(n) || n < 1 || n > 10000) {
      errors.students = 'O\'quvchilar sonini 1 dan 10000 gacha butun son bilan kiriting.';
    } else {
      students = n;
    }
  }

  if (Object.keys(errors).length) {
    return jsonError('Formada xatolar bor. Belgilangan maydonlarni tekshiring.', 422, errors);
  }

  const nowIso = new Date().toISOString();
  const phone = formatPhoneUz(phoneRaw);
  const ua = String(request.headers.get('user-agent') || '').slice(0, 300);

  let id;
  try {
    const result = db
      .prepare(
        `INSERT INTO applications (topic, school, district, name, phone, students, format, subjects, comment, status, ip, user_agent, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'yangi', ?, ?, ?, ?)`
      )
      .run(topic, school, district, name, phone, students, format, subjects, comment, ip, ua, nowIso, nowIso);
    id = Number(result.lastInsertRowid);
    db.prepare('INSERT INTO submit_log (ip, created_at) VALUES (?, ?)').run(ip, now);
  } catch (err) {
    console.error('Application insert failed', err);
    return jsonError('Arizani saqlashda xatolik yuz berdi. Iltimos, qo\'ng\'iroq qiling.', 500);
  }

  const app = db.prepare('SELECT * FROM applications WHERE id = ?').get(id);
  try {
    await notifyNewApplication(app);
  } catch (err) {
    console.error('Notification error', err);
  }

  return NextResponse.json({ ok: true, id }, { status: 201 });
}
