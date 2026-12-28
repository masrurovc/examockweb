import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { UPLOAD_DIR } from './db';

export const MAX_VIDEO_BYTES = 500 * 1024 * 1024;
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export const VIDEO_EXTENSIONS = ['mp4', 'webm', 'mov'];
export const VIDEO_MIME = {
  mp4: ['video/mp4'],
  webm: ['video/webm'],
  mov: ['video/quicktime', 'video/mp4'],
};

export const IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

export function ensureUploadDir() {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

export function safeName(name) {
  return /^[a-zA-Z0-9._-]+$/.test(String(name || '')) && !String(name).includes('..');
}

export function detectVideoExt(filename) {
  const ext = String(filename || '').split('.').pop()?.toLowerCase() || '';
  return VIDEO_EXTENSIONS.includes(ext) ? ext : '';
}

/** Fayl boshidagi imzoni tekshiradi: MP4/MOV (ftyp), WebM (EBML). */
export function sniffVideoHead(head, ext) {
  if (!head || head.length < 12) return false;
  if (ext === 'webm') {
    return head[0] === 0x1a && head[1] === 0x45 && head[2] === 0xdf && head[3] === 0xa3;
  }
  return head.slice(4, 8).toString('ascii') === 'ftyp';
}

export function detectImageMime(head) {
  if (!head || head.length < 12) return '';
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return 'image/jpeg';
  if (head.slice(0, 8).toString('hex') === '89504e470d0a1a0a') return 'image/png';
  if (head.slice(0, 4).toString('ascii') === 'RIFF' && head.slice(8, 12).toString('ascii') === 'WEBP') return 'image/webp';
  if (head.slice(4, 8).toString('ascii') === 'ftyp' && ['avif', 'avis', 'mif1'].some((b) => head.slice(8, 12).toString('ascii').includes(b))) {
    return 'image/avif';
  }
  if (head.slice(4, 8).toString('ascii') === 'ftyp') {
    const brand = head.slice(8, 12).toString('ascii');
    if (brand === 'avif' || brand === 'avis') return 'image/avif';
  }
  return '';
}

/**
 * Rasmni WebP ga aylantiradi, o'lchamini cheklaydi.
 * kind: 'poster' | 'cover' | 'sponsor' | 'seo' | 'inline'
 */
export async function saveOptimizedImage(file, kind = 'inline') {
  if (!file || typeof file === 'string') throw new Error('Rasm tanlanmadi');
  if (file.size > MAX_IMAGE_BYTES) throw new Error('Rasm hajmi 8 MB dan oshmasligi kerak');
  const buffer = Buffer.from(await file.arrayBuffer());
  const detected = detectImageMime(buffer.subarray(0, 16));
  if (!detected) throw new Error('Faqat JPG, PNG, WebP yoki AVIF rasm yuklash mumkin');
  if (file.type && !IMAGE_MIME.has(file.type) && !detected) throw new Error('Rasm turi qo\'llab-quvvatlanmaydi');

  ensureUploadDir();
  const config = {
    poster: { width: 1920, height: 1080, fit: 'cover', quality: 82 },
    cover: { width: 1600, height: 1000, fit: 'cover', quality: 82 },
    seo: { width: 1200, height: 630, fit: 'cover', quality: 84 },
    sponsor: { width: 520, height: 260, fit: 'inside', quality: 86 },
    inline: { width: 1800, height: null, fit: 'inside', quality: 84 },
  }[kind] || { width: 1800, height: null, fit: 'inside', quality: 84 };

  const extByMime = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif' };
  const ext = extByMime[detected] || 'bin';
  const output = buffer;
  const filename = `${crypto.randomUUID()}.${ext}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, filename), output);
  return { filename, url: `/api/media/${filename}`, size: output.length };
}

export function deleteUploadByUrl(url) {
  if (!url || !String(url).startsWith('/api/media/')) return;
  const name = String(url).split('/').pop();
  if (!safeName(name)) return;
  const full = path.join(UPLOAD_DIR, name);
  if (path.dirname(full) !== path.resolve(UPLOAD_DIR)) return;
  try {
    fs.unlinkSync(full);
  } catch {
    // Fayl allaqachon o'chirilgan bo'lishi mumkin.
  }
}
