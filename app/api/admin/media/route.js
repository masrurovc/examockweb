import { NextResponse } from 'next/server';
import { db } from '../../../../lib/db';
import { saveOptimizedImage, deleteUploadByUrl, MAX_IMAGE_BYTES } from '../../../../lib/media';
import { requireAdminApi, badRequest } from '../../../../lib/adminApi';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const KINDS = ['poster', 'cover', 'sponsor', 'seo', 'inline'];

export async function POST(request) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const length = Number(request.headers.get('content-length') || 0);
  if (length > 14 * 1024 * 1024) return badRequest('Rasm hajmi 8 MB dan oshmasligi kerak.', 413);

  let form;
  try {
    form = await request.formData();
  } catch {
    return badRequest('Rasm yuborilmadi.');
  }
  const file = form.get('file');
  const kind = String(form.get('kind') || 'inline');
  const videoIdRaw = form.get('videoId');
  if (!KINDS.includes(kind)) return badRequest('Rasm turi noto\'g\'ri.');
  if (!file || typeof file === 'string') return badRequest('Rasm tanlanmadi.');
  if (file.size > MAX_IMAGE_BYTES) return badRequest('Rasm hajmi 8 MB dan oshmasligi kerak.', 413);

  let saved;
  try {
    saved = await saveOptimizedImage(file, kind);
  } catch (err) {
    return badRequest(String(err?.message || 'Rasmni saqlab bo\'lmadi.'));
  }

  let updatedVideo = null;
  if (kind === 'poster' && videoIdRaw) {
    const videoId = Number(videoIdRaw);
    const existing = db.prepare('SELECT * FROM videos WHERE id = ?').get(videoId);
    if (!existing) {
      deleteUploadByUrl(saved.url);
      return badRequest('Video topilmadi.', 404);
    }
    if (existing.poster_url) deleteUploadByUrl(existing.poster_url);
    db.prepare('UPDATE videos SET poster_url = ?, updated_at = ? WHERE id = ?').run(saved.url, new Date().toISOString(), videoId);
    updatedVideo = db.prepare('SELECT * FROM videos WHERE id = ?').get(videoId);
  }

  return NextResponse.json({ ok: true, url: saved.url, ...(updatedVideo ? { video: updatedVideo } : {}) }, { status: 201 });
}
