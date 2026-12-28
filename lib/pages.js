import { LOCALE_CODES, normalizeLocale } from './i18n';

// Maxsus sahifalar konstruktori: blok turlari, maydonlari va tozalash qoidalari.

export const RESERVED_SLUGS = new Set([
  'api', 'boshqaruv', 'admin', 'kirish', '_next', 'static', 'public', 'brand', 'demo', 'media',
  'robots.txt', 'sitemap.xml', 'favicon.ico', 'og-image.jpg', 'site.webmanifest',
  'dtm-mock-test', 'milliy-sertifikat-mock-test', 'turnir', 'yangiliklar', 'aloqa', 'ariza',
  'maxfiylik-siyosati', 'not-found', 'null', 'undefined', 'yangilik', 'sahifa',
]);

export function isValidSlug(slug) {
  const s = String(slug || '');
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) && s.length >= 2 && s.length <= 60 && !RESERVED_SLUGS.has(s);
}

export function slugifyAscii(input) {
  return String(input || '')
    .toLowerCase()
    .replace(/[ʻʼ‘’'`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export function emptyLocalized(value = '') {
  return { uz: value, ru: '', en: '' };
}

export function normalizeLocalized(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return { uz: String(value.uz ?? ''), ru: String(value.ru ?? ''), en: String(value.en ?? '') };
  }
  return { uz: String(value ?? ''), ru: '', en: '' };
}

// Har bir blok turi: nomi, tavsifi va maydonlari.
// Maydon turi: text | textarea | image | url | items (title/text) | faq (question/answer) | gallery (src/caption)
export const BLOCK_TYPES = {
  hero: {
    label: 'Katta sarlavha (hero)',
    hint: 'Sahifaning yuqori qismi: kichik yozuv, katta sarlavha, matn va tugmalar.',
    fields: [
      { key: 'eyebrow', label: 'Yuqori kichik yozuv', type: 'text' },
      { key: 'title', label: 'Sarlavha', type: 'text' },
      { key: 'accent', label: 'Sarlavhaning rangli qismi', type: 'text' },
      { key: 'text', label: 'Matn', type: 'textarea' },
      { key: 'primaryLabel', label: 'Asosiy tugma matni', type: 'text' },
      { key: 'primaryHref', label: 'Asosiy tugma havolasi (masalan /ariza)', type: 'url' },
      { key: 'secondaryLabel', label: 'Ikkinchi tugma matni', type: 'text' },
      { key: 'secondaryHref', label: 'Ikkinchi tugma havolasi', type: 'url' },
    ],
  },
  heading: {
    label: 'Sarlavha',
    hint: 'Bo\'lim sarlavhasi.',
    fields: [
      { key: 'text', label: 'Sarlavha matni', type: 'text' },
      { key: 'sub', label: 'Sarlavha ostidagi izoh', type: 'textarea' },
    ],
  },
  text: {
    label: 'Matn',
    hint: 'Oddiy xatboshi yoki bir nechta xatboshi (bo\'sh qator bilan ajrating).',
    fields: [{ key: 'text', label: 'Matn', type: 'textarea', big: true }],
  },
  image: {
    label: 'Rasm',
    hint: 'Rasm manzili yoki yuklangan media havolasi.',
    fields: [
      { key: 'src', label: 'Rasm manzili (/api/media/... yoki https://...)', type: 'image' },
      { key: 'alt', label: 'Rasm tavsifi (ko\'rinmas matn)', type: 'text' },
      { key: 'caption', label: 'Rasm ostidagi izoh', type: 'text' },
    ],
  },
  cards: {
    label: 'Kartochkalar',
    hint: '2 tadan 8 tagacha kartochka: sarlavha va matn.',
    fields: [{ key: 'items', label: 'Kartochkalar', type: 'items', itemLabels: ['Sarlavha', 'Matn'] }],
  },
  steps: {
    label: 'Bosqichlar',
    hint: 'Raqamlangan qadamlar ro\'yxati.',
    fields: [{ key: 'items', label: 'Bosqichlar', type: 'items', itemLabels: ['Sarlavha', 'Matn'] }],
  },
  gallery: {
    label: 'Galereya',
    hint: 'Rasmlar to\'plami.',
    fields: [{ key: 'items', label: 'Rasmlar', type: 'gallery', itemLabels: ['Rasm manzili', 'Izoh'] }],
  },
  quote: {
    label: 'Iqtibos',
    hint: 'Katta iqtibos va muallif.',
    fields: [
      { key: 'text', label: 'Iqtibos matni', type: 'textarea' },
      { key: 'author', label: 'Muallif', type: 'text' },
    ],
  },
  faq: {
    label: 'Savol-javob',
    hint: 'Bu sahifadagi ko\'p so\'raladigan savollar.',
    fields: [{ key: 'items', label: 'Savollar', type: 'faq' }],
  },
  cta: {
    label: 'Chaqiruv (banner)',
    hint: 'Harakatga chaqiruvchi keng blok.',
    fields: [
      { key: 'title', label: 'Sarlavha', type: 'text' },
      { key: 'text', label: 'Matn', type: 'textarea' },
      { key: 'buttonLabel', label: 'Tugma matni', type: 'text' },
      { key: 'buttonHref', label: 'Tugma havolasi', type: 'url' },
    ],
  },
  button: {
    label: 'Tugma',
    hint: 'Bitta tugma.',
    fields: [
      { key: 'label', label: 'Tugma matni', type: 'text' },
      { key: 'href', label: 'Havola', type: 'url' },
    ],
  },
  video: {
    label: 'Video',
    hint: 'YouTube havolasi yoki MP4/WebM fayl manzili.',
    fields: [
      { key: 'src', label: 'Video havolasi', type: 'image' },
      { key: 'title', label: 'Video sarlavhasi', type: 'text' },
    ],
  },
  form: {
    label: 'Ariza formasi',
    hint: 'Saytning ariza formasi shu joyda chiqadi.',
    fields: [
      { key: 'title', label: 'Forma sarlavhasi', type: 'text' },
      { key: 'text', label: 'Forma ustidagi izoh', type: 'textarea' },
    ],
  },
  spacer: {
    label: 'Bo\'sh joy',
    hint: 'Bo\'limlar orasida bo\'sh masofa.',
    fields: [{ key: 'size', label: 'Balandlik', type: 'select', options: [['sm', 'Kichik'], ['md', 'O\'rta'], ['lg', 'Katta']] }],
  },
};

export const STYLE_OPTIONS = {
  width: [['wide', 'Keng'], ['normal', 'Oddiy'], ['narrow', 'Tor']],
  surface: [['glass', 'Shisha (liquid glass)'], ['tint', 'Rangli shisha'], ['dark', 'To\'q shisha'], ['none', 'Shaffof']],
  align: [['left', 'Chapga'], ['center', 'Markazga']],
  pad: [['sm', 'Kichik'], ['md', 'O\'rta'], ['lg', 'Katta']],
};

export function defaultStyle() {
  return { width: 'normal', surface: 'none', align: 'left', pad: 'md' };
}

export function makeBlock(type, id) {
  const def = BLOCK_TYPES[type];
  if (!def) return null;
  const data = {};
  for (const f of def.fields) {
    if (f.type === 'items' || f.type === 'faq' || f.type === 'gallery') data[f.key] = [defaultItem(f.type), defaultItem(f.type)];
    else if (f.type === 'select') data[f.key] = f.options?.[1]?.[0] || f.options?.[0]?.[0] || '';
    else if (f.type === 'image' && f.key === 'src') data[f.key] = '';
    else data[f.key] = emptyLocalized('');
  }
  return {
    id: id || `b-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    hidden: false,
    style: defaultStyle(),
    data,
  };
}

function defaultItem(type) {
  if (type === 'faq') return { question: emptyLocalized(''), answer: emptyLocalized('') };
  if (type === 'gallery') return { src: emptyLocalized(''), caption: emptyLocalized('') };
  return { title: emptyLocalized(''), text: emptyLocalized('') };
}

function cleanText(value, max = 4000) {
  return String(value ?? '').replace(/\u0000/g, '').trim().slice(0, max);
}

function cleanHref(value) {
  const s = cleanText(value, 500);
  if (!s) return '';
  if (/^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i.test(s)) return s;
  return '';
}

function cleanMedia(value) {
  const s = cleanText(value, 500);
  if (!s) return '';
  if (/^(\/api\/media\/[A-Za-z0-9._-]+|\/demo\/[A-Za-z0-9._-]+|\/brand\/[A-Za-z0-9._-]+|https?:\/\/[^\s]+)$/i.test(s)) return s;
  return '';
}

function cleanLocalized(value, max = 4000) {
  const src = normalizeLocalized(value);
  const out = {};
  for (const code of LOCALE_CODES) out[code] = cleanText(src[code], max);
  return out;
}

function cleanItem(type, item) {
  const src = item && typeof item === 'object' ? item : {};
  if (type === 'faq') return { question: cleanLocalized(src.question, 400), answer: cleanLocalized(src.answer, 4000) };
  if (type === 'gallery') return { src: cleanLocalized(src.src, 500), caption: cleanLocalized(src.caption, 400) };
  return { title: cleanLocalized(src.title, 300), text: cleanLocalized(src.text, 2500) };
}

export function sanitizeBlock(input) {
  if (!input || typeof input !== 'object') return null;
  const def = BLOCK_TYPES[input.type];
  if (!def) return null;
  const dataIn = input.data && typeof input.data === 'object' ? input.data : {};
  const data = {};
  for (const f of def.fields) {
    const raw = dataIn[f.key];
    if (f.type === 'items' || f.type === 'faq' || f.type === 'gallery') {
      const arr = Array.isArray(raw) ? raw.slice(0, 24) : [];
      data[f.key] = arr.map((it) => cleanItem(f.type, it)).filter((it) => {
        if (f.type === 'gallery') return Object.values(it.src || {}).some(Boolean);
        if (f.type === 'faq') return Object.values(it.question || {}).some(Boolean) && Object.values(it.answer || {}).some(Boolean);
        return Object.values(it.title || {}).some(Boolean) || Object.values(it.text || {}).some(Boolean);
      });
    } else if (f.type === 'select') {
      const allowed = (f.options || []).map((o) => o[0]);
      data[f.key] = allowed.includes(raw) ? raw : allowed[0] || '';
    } else if (f.type === 'url') {
      data[f.key] = cleanHref(raw);
    } else if (f.type === 'image') {
      data[f.key] = f.key === 'src' ? cleanMedia(raw) : cleanLocalized(raw, 400);
    } else {
      data[f.key] = cleanLocalized(raw, f.big ? 8000 : 1500);
    }
  }
  const st = input.style && typeof input.style === 'object' ? input.style : {};
  const pickOpt = (key) => {
    const allowed = STYLE_OPTIONS[key].map((o) => o[0]);
    return allowed.includes(st[key]) ? st[key] : STYLE_OPTIONS[key][0][0];
  };
  return {
    id: cleanText(input.id, 60) || `b-${Math.random().toString(36).slice(2, 9)}`,
    type: input.type,
    hidden: Boolean(input.hidden),
    style: { width: pickOpt('width'), surface: pickOpt('surface'), align: pickOpt('align'), pad: pickOpt('pad') },
    data,
  };
}

export function sanitizeBlocks(input) {
  if (!Array.isArray(input)) return [];
  return input.map(sanitizeBlock).filter(Boolean).slice(0, 40);
}

export function sanitizeTitles(input) {
  const src = input && typeof input === 'object' ? input : {};
  const out = {};
  for (const code of LOCALE_CODES) out[code] = cleanText(src[code], 120);
  return out;
}

export function sanitizePageSeo(input) {
  const src = input && typeof input === 'object' ? input : {};
  const out = {};
  for (const code of LOCALE_CODES) {
    const row = src[code] && typeof src[code] === 'object' ? src[code] : {};
    out[code] = {
      title: cleanText(row.title, 180),
      description: cleanText(row.description, 500),
    };
  }
  return out;
}

export function localizeValue(value, locale) {
  if (typeof value === 'string') return value;
  if (!value || typeof value !== 'object') return '';
  const loc = normalizeLocale(locale);
  return String(value[loc] || value.uz || '').trim();
}

export function hasAnyLocalized(value) {
  if (typeof value === 'string') return value.trim() !== '';
  if (!value || typeof value !== 'object') return false;
  return Object.values(value).some((v) => String(v || '').trim() !== '');
}
