import { NextResponse } from 'next/server';
import { db } from '../../../../../lib/db';
import { requireAdminApi, readJson, cleanString, isValidMediaUrl, badRequest } from '../../../../../lib/adminApi';
import { deleteUploadByUrl } from '../../../../../lib/media';
import { parseYouTubeId } from '../../../../../lib/video';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function getVideo(id) {
  return db.prepare('SELECT * FROM videos WHERE id = ?').get(id);
}

export async function PATCH(request, { params }) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const { id } = await params;
  const videoId = Number(id);
  const existing = getVideo(videoId);
  if (!existing) return badRequest('Video topilmadi.', 404);
  const { data, error } = await readJson(request);
  if (error) return badRequest('So\'rov noto\'g\'ri.');

  if (data.move === 'up' || data.move === 'down') {
    const list = db.prepare('SELECT id FROM videos ORDER BY is_active DESC, sort_order ASC, id DESC').all().map((r) => r.id);
    const idx = list.indexOf(videoId);
    const swapWith = data.move === 'up' ? idx - 1 : idx + 1;
    if (idx >= 0 && swapWith >= 0 && swapWith < list.length) {
      [list[idx], list[swapWith]] = [list[swapWith], list[idx]];
      const update = db.prepare('UPDATE videos SET sort_order = ?, updated_at = ? WHERE id = ?');
      const now = new Date().toISOString();
      db.transaction(() => {
        list.forEach((vid, i) => update.run(i, now, vid));
      })();
    }
    return NextResponse.json({ ok: true, video: getVideo(videoId) });
  }

  const title = data.title !== undefined ? cleanString(data.title, 180) : existing.title;
  const description = data.description !== undefined ? cleanString(data.description, 800) : existing.description;
  const posterUrl = data.posterUrl !== undefined ? cleanString(data.posterUrl, 300) : existing.poster_url;
  let youtubeId = existing.youtube_id;
  if (data.youtubeUrl !== undefined && existing.source_type === 'youtube') {
    youtubeId = parseYouTubeId(data.youtubeUrl);
    if (!youtubeId) return badRequest('YouTube havolasi noto\'g\'ri.');
  }
  if (!title) return badRequest('Video sarlavhasini kiriting.');
  if (!isValidMediaUrl(posterUrl)) return badRequest('Muqova rasmi manzili noto\'g\'ri.');

  const now = new Date().toISOString();
  let isActive = existing.is_active;
  let isVisible = existing.is_visible;
  if (data.isVisible !== undefined) isVisible = data.isVisible ? 1 : 0;
  if (data.isActive === true) isActive = 1;
  if (data.isActive === false) isActive = 0;

  db.transaction(() => {
    if (data.isActive === true) {
      db.prepare('UPDATE videos SET is_active = 0 WHERE id != ?').run(videoId);
    }
    db.prepare(
      `UPDATE videos SET title = ?, description = ?, poster_url = ?, youtube_id = ?, is_active = ?, is_visible = ?, updated_at = ? WHERE id = ?`
    ).run(title, description, posterUrl, youtubeId, isActive, isVisible, now, videoId);
  })();

  return NextResponse.json({ ok: true, video: getVideo(videoId) });
}

export async function DELETE(request, { params }) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const { id } = await params;
  const videoId = Number(id);
  const existing = getVideo(videoId);
  if (!existing) return badRequest('Video topilmadi.', 404);

  db.prepare('DELETE FROM videos WHERE id = ?').run(videoId);
  if (existing.file_url) deleteUploadByUrl(existing.file_url);
  if (existing.poster_url) deleteUploadByUrl(existing.poster_url);

  // Agar asosiy video o'chirilgan bo'lsa, ko'rinadigan birinchi videoni asosiy qilamiz.
  const remaining = db.prepare('SELECT id FROM videos WHERE is_visible = 1 ORDER BY sort_order ASC, id DESC').all();
  if (remaining.length) {
    const anyActive = db.prepare('SELECT 1 FROM videos WHERE is_active = 1 AND is_visible = 1').get();
    if (!anyActive) {
      db.prepare('UPDATE videos SET is_active = 1 WHERE id = ?').run(remaining[0].id);
    }
  }
  return NextResponse.json({ ok: true });
}
