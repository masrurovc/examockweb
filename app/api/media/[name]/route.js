import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { UPLOAD_DIR } from '../../../../lib/db';
import { safeName } from '../../../../lib/media';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MIME = {
  webp: 'image/webp',
  avif: 'image/avif',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
};

function fileResponse(request, name, headOnly = false) {
  if (!safeName(name)) return new Response('Not found', { status: 404 });
  const filePath = path.join(UPLOAD_DIR, name);
  if (path.dirname(path.resolve(filePath)) !== path.resolve(UPLOAD_DIR)) {
    return new Response('Not found', { status: 404 });
  }
  let stat;
  try {
    stat = fs.statSync(filePath);
  } catch {
    return new Response('Not found', { status: 404 });
  }
  if (!stat.isFile()) return new Response('Not found', { status: 404 });

  const ext = name.split('.').pop().toLowerCase();
  const type = MIME[ext] || 'application/octet-stream';
  const total = stat.size;
  const baseHeaders = {
    'Content-Type': type,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
    'Cross-Origin-Resource-Policy': 'same-origin',
  };

  const range = request.headers.get('range');
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (m) {
      let start;
      let end;
      if (m[1] === '' && m[2] !== '') {
        const suffix = Number(m[2]);
        start = Math.max(0, total - suffix);
        end = total - 1;
      } else {
        start = Number(m[1]);
        end = m[2] === '' ? total - 1 : Math.min(Number(m[2]), total - 1);
      }
      if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= total) {
        return new Response('Range Not Satisfiable', {
          status: 416,
          headers: { ...baseHeaders, 'Content-Range': `bytes */${total}` },
        });
      }
      const headers = {
        ...baseHeaders,
        'Content-Range': `bytes ${start}-${end}/${total}`,
        'Content-Length': String(end - start + 1),
      };
      if (headOnly) return new Response(null, { status: 206, headers });
      const stream = Readable.toWeb(fs.createReadStream(filePath, { start, end }));
      return new Response(stream, { status: 206, headers });
    }
  }

  const headers = { ...baseHeaders, 'Content-Length': String(total) };
  if (headOnly) return new Response(null, { status: 200, headers });
  const stream = Readable.toWeb(fs.createReadStream(filePath));
  return new Response(stream, { status: 200, headers });
}

export async function GET(request, { params }) {
  const { name } = await params;
  return fileResponse(request, name);
}

export async function HEAD(request, { params }) {
  const { name } = await params;
  return fileResponse(request, name, true);
}
