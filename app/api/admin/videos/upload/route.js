import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { NextResponse } from 'next/server';
import { db, UPLOAD_DIR } from '../../../../../lib/db';
import {
  MAX_VIDEO_BYTES,
  detectVideoExt,
  sniffVideoHead,
  ensureUploadDir,
  VIDEO_MIME,
} from '../../../../../lib/media';
import { requireAdminApi, cleanString, isValidMediaUrl, badRequest } from '../../../../../lib/adminApi';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 600;

function decodeHeader(value) {
  try {
    return decodeURIComponent(String(value || ''));
  } catch {
    return String(value || '');
  }
}

export async function POST(request) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;

  const originalName = decodeHeader(request.headers.get('x-file-name')).slice(0, 240);
  const title = cleanString(decodeHeader(request.headers.get('x-title')), 180);
  const description = cleanString(decodeHeader(request.headers.get('x-description')), 800);
  const posterUrl = cleanString(decodeHeader(request.headers.get('x-poster-url')), 300);
  const makeActive = request.headers.get('x-make-active') !== '0';
  const declaredMime = String(request.headers.get('x-file-mime') || '').toLowerCase();
  const contentLength = Number(request.headers.get('content-length') || 0);

  if (!title) return badRequest('Video sarlavhasini kiriting.');
  const ext = detectVideoExt(originalName);
  if (!ext) return badRequest('Faqat MP4, WebM yoki MOV formatidagi videoni yuklash mumkin.');
  if (declaredMime && !declaredMime.startsWith('video/') && declaredMime !== 'application/octet-stream') {
    return badRequest('Yuklangan fayl video turida emas.');
  }
  if (contentLength && contentLength > MAX_VIDEO_BYTES) {
    return badRequest('Video hajmi 500 MB dan oshmasligi kerak.', 413);
  }
  if (!isValidMediaUrl(posterUrl)) return badRequest('Muqova rasmi manzili noto\'g\'ri.');
  if (!request.body) return badRequest('Video fayli yuborilmadi.');

  ensureUploadDir();
  const tempName = `.upload-${crypto.randomUUID()}.${ext}.part`;
  const tempPath = path.join(UPLOAD_DIR, tempName);
  let received = 0;
  let tooLarge = false;

  const limiter = new Transform({
    transform(chunk, _enc, cb) {
      received += chunk.length;
      if (received > MAX_VIDEO_BYTES) {
        tooLarge = true;
        const err = new Error('TOO_LARGE');
        err.code = 'TOO_LARGE';
        cb(err);
        return;
      }
      cb(null, chunk);
    },
  });

  try {
    const source = Readable.fromWeb(request.body);
    await pipeline(source, limiter, fs.createWriteStream(tempPath, { flags: 'wx' }));
  } catch (err) {
    try {
      fs.unlinkSync(tempPath);
    } catch {
      // temp fayl yaratilmagan bo'lishi mumkin
    }
    if (tooLarge || err?.code === 'TOO_LARGE') {
      return badRequest('Video hajmi 500 MB dan oshmasligi kerak.', 413);
    }
    return badRequest('Yuklash uzildi yoki xatolik yuz berdi. Qayta urinib ko\'ring.', 400);
  }

  if (received === 0) {
    try { fs.unlinkSync(tempPath); } catch {}
    return badRequest('Bo\'sh fayl yuklab bo\'lmaydi.');
  }
  if (received > MAX_VIDEO_BYTES) {
    try { fs.unlinkSync(tempPath); } catch {}
    return badRequest('Video hajmi 500 MB dan oshmasligi kerak.', 413);
  }

  // Fayl turini boshidagi imzodan tekshiramiz.
  let head;
  try {
    const fd = fs.openSync(tempPath, 'r');
    head = Buffer.alloc(16);
    fs.readSync(fd, head, 0, 16, 0);
    fs.closeSync(fd);
  } catch {
    try { fs.unlinkSync(tempPath); } catch {}
    return badRequest('Faylni tekshirib bo\'lmadi.');
  }
  if (!sniffVideoHead(head, ext)) {
    try { fs.unlinkSync(tempPath); } catch {}
    return badRequest('Fayl mazmuni video formatiga mos emas. MP4, WebM yoki MOV yuklang.');
  }

  const stored = `${crypto.randomUUID()}.${ext}`;
  const finalPath = path.join(/* turbopackIgnore: true */ UPLOAD_DIR, stored);
  try {
    fs.renameSync(tempPath, finalPath);
  } catch {
    try { fs.unlinkSync(tempPath); } catch {}
    return badRequest('Faylni saqlab bo\'lmadi.');
  }

  const mime = VIDEO_MIME[ext]?.[0] || 'video/mp4';
  const now = new Date().toISOString();
  try {
    const tx = db.transaction(() => {
      const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM videos').get().m;
      const activeCount = db.prepare('SELECT COUNT(*) AS c FROM videos WHERE is_active = 1').get().c;
      const active = makeActive || activeCount === 0 ? 1 : 0;
      if (active) db.prepare('UPDATE videos SET is_active = 0').run();
      const res = db
        .prepare(
          `INSERT INTO videos (title, description, source_type, file_url, original_name, mime, size, youtube_id, poster_url, is_active, is_visible, sort_order, created_at, updated_at)
           VALUES (?, ?, 'file', ?, ?, ?, ?, '', ?, ?, 1, ?, ?, ?)`
        )
        .run(title, description, `/api/media/${stored}`, originalName, mime, received, posterUrl, active, maxOrder + 1, now, now);
      return Number(res.lastInsertRowid);
    });
    const id = tx();
    const video = db.prepare('SELECT * FROM videos WHERE id = ?').get(id);
    return NextResponse.json({ ok: true, video }, { status: 201 });
  } catch (err) {
    try { fs.unlinkSync(finalPath); } catch {}
    console.error('Video insert failed', err);
    return badRequest('Videoni saqlashda xatolik yuz berdi.', 500);
  }
}
