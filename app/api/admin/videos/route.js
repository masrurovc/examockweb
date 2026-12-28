import { NextResponse } from 'next/server';
import { db } from '../../../../lib/db';
import { requireAdminApi, readJson, cleanString, isValidMediaUrl, badRequest } from '../../../../lib/adminApi';
import { parseYouTubeId } from '../../../../lib/video';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const { data, error } = await readJson(request);
  if (error) return badRequest('So\'rov noto\'g\'ri.');

  const title = cleanString(data.title, 180);
  const description = cleanString(data.description, 800);
  const youtubeId = parseYouTubeId(data.youtubeUrl);
  const posterUrl = cleanString(data.posterUrl, 300);
  const makeActive = data.makeActive !== false;
  if (!title) return badRequest('Video sarlavhasini kiriting.');
  if (!youtubeId) return badRequest('YouTube havolasi noto\'g\'ri. Namuna: https://www.youtube.com/watch?v=...');
  if (!isValidMediaUrl(posterUrl)) return badRequest('Muqova rasmi manzili noto\'g\'ri.');

  const now = new Date().toISOString();
  const tx = db.transaction(() => {
    const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM videos').get().m;
    const activeCount = db.prepare('SELECT COUNT(*) AS c FROM videos WHERE is_active = 1').get().c;
    const active = makeActive || activeCount === 0 ? 1 : 0;
    if (active) db.prepare('UPDATE videos SET is_active = 0').run();
    const res = db
      .prepare(
        `INSERT INTO videos (title, description, source_type, file_url, original_name, mime, size, youtube_id, poster_url, is_active, is_visible, sort_order, created_at, updated_at)
         VALUES (?, ?, 'youtube', '', '', '', 0, ?, ?, ?, 1, ?, ?, ?)`
      )
      .run(title, description, youtubeId, posterUrl, active, maxOrder + 1, now, now);
    return Number(res.lastInsertRowid);
  });
  const id = tx();
  const video = db.prepare('SELECT * FROM videos WHERE id = ?').get(id);
  return NextResponse.json({ ok: true, video }, { status: 201 });
}
