import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  DEFAULT_CONTENT,
  DEFAULT_STEPS,
  DEFAULT_FAQS,
  DEFAULT_CONTACT,
  DEFAULT_TOURNAMENT,
  DEFAULT_PRICING,
  DEFAULT_SEO,
  DEFAULT_FAQ_PAGE,
} from './defaults';
import { normalizeLocale, textValue } from './i18n';
import {
  CONTENT_RU,
  CONTENT_EN,
  STEPS_RU,
  STEPS_EN,
  FAQS_RU,
  FAQS_EN,
  FAQ_PAGE_RU,
  FAQ_PAGE_EN,
  TOURNAMENT_RU,
  TOURNAMENT_EN,
} from './content-i18n';
import { SEO_RU, SEO_EN } from './seo-i18n';

const DATA_DIR = process.env.EXAMOCK_DATA_DIR || path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'examock.db');
export const UPLOAD_DIR = process.env.EXAMOCK_UPLOAD_DIR || path.join(DATA_DIR, 'uploads');

function ensureDirs() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

function deepMerge(base, extra) {
  if (Array.isArray(base)) return Array.isArray(extra) ? extra : base;
  if (base && typeof base === 'object' && extra && typeof extra === 'object') {
    const out = { ...base };
    for (const key of Object.keys(extra)) {
      out[key] = key in base ? deepMerge(base[key], extra[key]) : extra[key];
    }
    return out;
  }
  return extra === undefined || extra === null ? base : extra;
}

function createDb() {
  ensureDirs();
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');

  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS steps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      visual TEXT NOT NULL,
      title TEXT NOT NULL,
      text TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS faqs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS videos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      source_type TEXT NOT NULL DEFAULT 'file',
      file_url TEXT DEFAULT '',
      original_name TEXT DEFAULT '',
      mime TEXT DEFAULT '',
      size INTEGER DEFAULT 0,
      youtube_id TEXT DEFAULT '',
      poster_url TEXT DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 0,
      is_visible INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic TEXT NOT NULL,
      school TEXT NOT NULL,
      district TEXT DEFAULT '',
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      students INTEGER,
      format TEXT DEFAULT '',
      subjects TEXT DEFAULT '',
      comment TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'yangi',
      admin_note TEXT DEFAULT '',
      ip TEXT DEFAULT '',
      user_agent TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      application_id INTEGER NOT NULL,
      channel TEXT NOT NULL,
      status TEXT NOT NULL,
      detail TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS news (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      excerpt TEXT DEFAULT '',
      content TEXT DEFAULT '',
      cover_image TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'draft',
      published_at TEXT,
      seo_title TEXT DEFAULT '',
      seo_description TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      author TEXT NOT NULL,
      role TEXT DEFAULT '',
      school TEXT DEFAULT '',
      text TEXT NOT NULL,
      published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      school TEXT DEFAULT '',
      held_on TEXT DEFAULT '',
      students INTEGER,
      note TEXT DEFAULT '',
      published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      token_hash TEXT NOT NULL UNIQUE,
      user_id INTEGER NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES admin_users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS login_guard (
      ip TEXT PRIMARY KEY,
      failures INTEGER NOT NULL DEFAULT 0,
      locked_until INTEGER NOT NULL DEFAULT 0,
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS submit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ip TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS pages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL DEFAULT 'published',
      nav_enabled INTEGER NOT NULL DEFAULT 1,
      nav_order INTEGER NOT NULL DEFAULT 0,
      titles TEXT NOT NULL DEFAULT '{}',
      seo TEXT NOT NULL DEFAULT '{}',
      blocks TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_submit_log_ip ON submit_log(ip, created_at);
    CREATE INDEX IF NOT EXISTS idx_applications_created ON applications(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_news_status ON news(status, published_at DESC);
  `);

  // Yangiliklar uchun 3 tilli maydonlar (ru/en tarjimalari JSON ko'rinishida).
  try {
    const newsCols = db.prepare('PRAGMA table_info(news)').all().map((c) => c.name);
    if (!newsCols.includes('i18n')) db.exec("ALTER TABLE news ADD COLUMN i18n TEXT NOT NULL DEFAULT '{}'");
  } catch {
    // Jadval hali yaratilmagan bo'lsa, keyingi ishga tushirishda qo'shiladi.
  }

  seed(db);
  return db;
}

function setSetting(db, key, value, now) {
  db.prepare(
    'INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at'
  ).run(key, JSON.stringify(value), now);
}

function seed(db) {
  const now = new Date().toISOString();

  const seeds = {
    content: DEFAULT_CONTENT,
    contact: DEFAULT_CONTACT,
    tournament: DEFAULT_TOURNAMENT,
    pricing: DEFAULT_PRICING,
    seo: DEFAULT_SEO,
    faq_pages: DEFAULT_FAQ_PAGE,
    telegram: { botToken: '', chatId: '' },
  };
  for (const [key, value] of Object.entries(seeds)) {
    const exists = db.prepare('SELECT 1 FROM settings WHERE key = ?').get(key);
    if (!exists) setSetting(db, key, value, now);
  }

  const stepCount = db.prepare('SELECT COUNT(*) AS c FROM steps').get().c;
  if (stepCount === 0) {
    const insert = db.prepare('INSERT INTO steps (visual, title, text, sort_order) VALUES (?, ?, ?, ?)');
    DEFAULT_STEPS.forEach((s, i) => insert.run(s.visual, s.title, s.text, i));
  }

  const faqCount = db.prepare('SELECT COUNT(*) AS c FROM faqs').get().c;
  if (faqCount === 0) {
    const insert = db.prepare('INSERT INTO faqs (question, answer, sort_order) VALUES (?, ?, ?)');
    DEFAULT_FAQS.forEach((f, i) => insert.run(f.question, f.answer, i));
  }

  const videoCount = db.prepare('SELECT COUNT(*) AS c FROM videos').get().c;
  if (videoCount === 0) {
    db.prepare(
      `INSERT INTO videos (title, description, source_type, file_url, original_name, mime, size, youtube_id, poster_url, is_active, is_visible, sort_order, created_at, updated_at)
       VALUES (?, ?, 'file', ?, ?, ?, ?, '', ?, 1, 1, 0, ?, ?)`
    ).run(
      'ExaMock qanday ishlaydi',
      'Arizadan natijagacha: maktabda o\'tkaziladigan mock imtihonning qisqa namoyishi.',
      '/demo/examock-demo.mp4',
      'examock-demo.mp4',
      'video/mp4',
      627839,
      '/demo/poster.webp',
      now,
      now
    );
  }

  // Birinchi administrator paroli kodda saqlanmaydi.
  // ADMIN_PASSWORD muhit o'zgaruvchisi berilgan bo'lsa, shu yerdan boshlanadi;
  // aks holda panel birinchi ochilishda parol o'rnatishni so'raydi.
  const adminCount = db.prepare('SELECT COUNT(*) AS c FROM admin_users').get().c;
  if (adminCount === 0 && process.env.ADMIN_PASSWORD) {
    const username = (process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase();
    const hash = hashPassword(process.env.ADMIN_PASSWORD);
    db.prepare('INSERT INTO admin_users (username, password_hash, created_at, updated_at) VALUES (?, ?, ?, ?)').run(
      username,
      hash,
      now,
      now
    );
  }
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}

export function verifyPassword(password, stored) {
  try {
    const [algo, saltHex, hashHex] = String(stored).split('$');
    if (algo !== 'scrypt') return false;
    const salt = Buffer.from(saltHex, 'hex');
    const expected = Buffer.from(hashHex, 'hex');
    const actual = crypto.scryptSync(password, salt, expected.length, { N: 16384, r: 8, p: 1 });
    return crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

const globalForDb = globalThis;
export const db = globalForDb.__examockDb || (globalForDb.__examockDb = createDb());

export function getSetting(key, fallback = null) {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  if (!row) return fallback;
  try {
    return JSON.parse(row.value);
  } catch {
    return fallback;
  }
}

export function setSettingValue(key, value) {
  setSetting(db, key, value, new Date().toISOString());
}

function localeValue() {
  return arguments.length ? normalizeLocale(arguments[0]) : 'uz';
}

export function getContent(locale) {
  const loc = localeValue(locale);
  const base = deepMerge(DEFAULT_CONTENT, getSetting('content', {}));
  if (loc === 'uz') return base;
  const def = loc === 'ru' ? CONTENT_RU : CONTENT_EN;
  const over = (getSetting('content_i18n', {}) || {})[loc] || {};
  return deepMerge(deepMerge(base, def), over);
}

export function getContentAll() {
  return { uz: getContent('uz'), ru: getContent('ru'), en: getContent('en') };
}

export function getContact() {
  return { ...DEFAULT_CONTACT, ...getSetting('contact', {}) };
}

export const TOURNAMENT_TEXT_KEYS = ['title', 'subtitle', 'location', 'description', 'sponsorNote'];

export function getTournament(locale) {
  const loc = localeValue(locale);
  const t = { ...DEFAULT_TOURNAMENT, ...getSetting('tournament', {}) };
  t.sponsors = Array.isArray(t.sponsors) ? t.sponsors : [];
  if (loc !== 'uz') {
    const def = loc === 'ru' ? TOURNAMENT_RU : TOURNAMENT_EN;
    const over = ((getSetting('tournament_i18n', {}) || {})[loc]) || {};
    for (const key of TOURNAMENT_TEXT_KEYS) {
      const custom = typeof over[key] === 'string' ? over[key].trim() : '';
      if (custom) t[key] = over[key];
      else if (def[key] !== undefined) t[key] = def[key];
    }
  }
  return t;
}

// Admin panel uchun: har bir tildagi joriy matnlar (standart tarjima yoki kiritilgan qiymat).
export function getTournamentI18nAll() {
  const out = {};
  for (const loc of ['ru', 'en']) {
    const tr = getTournament(loc);
    const row = {};
    for (const key of TOURNAMENT_TEXT_KEYS) row[key] = tr[key] || '';
    out[loc] = row;
  }
  return out;
}

export function getPricing(locale) {
  const loc = localeValue(locale);
  const base = { ...DEFAULT_PRICING, ...getSetting('pricing', {}) };
  if (loc === 'uz') return base;
  const over = ((getSetting('pricing_i18n', {}) || {})[loc]) || {};
  return {
    text: String(over.text ?? ''),
    note: over.note ?? (loc === 'ru'
      ? 'Чтобы узнать точную сумму, оставьте заявку или позвоните.'
      : 'To get the exact price, send an application or call us.'),
  };
}

export function getSeo(key, locale) {
  const loc = localeValue(locale);
  const seo = deepMerge(DEFAULT_SEO, getSetting('seo', {}));
  const base = { ...(seo[key] || DEFAULT_SEO[key] || DEFAULT_SEO.home) };
  if (loc === 'uz') return base;
  const def = (loc === 'ru' ? SEO_RU : SEO_EN)[key] || {};
  const over = (((getSetting('seo_i18n', {}) || {})[loc] || {})[key]) || {};
  return {
    title: (typeof over.title === 'string' && over.title.trim()) || def.title || base.title,
    description: (typeof over.description === 'string' && over.description.trim()) || def.description || base.description,
    image: base.image || '',
  };
}

// Admin panel uchun: barcha tillar va sahifalar bo'yicha SEO.
export function getSeoAll() {
  const out = { uz: {}, ru: {}, en: {} };
  for (const page of Object.keys(DEFAULT_SEO)) {
    for (const loc of ['uz', 'ru', 'en']) out[loc][page] = getSeo(page, loc);
  }
  return out;
}

export function getFaqPage(key, locale) {
  const loc = localeValue(locale);
  if (loc !== 'uz') {
    const def = (loc === 'ru' ? FAQ_PAGE_RU : FAQ_PAGE_EN)[key];
    const pages = ((getSetting('faq_pages_i18n', {}) || {})[loc]) || {};
    const page = pages[key];
    if (!def && !page) return null;
    return {
      title: page?.title || def?.title || '',
      items: Array.isArray(page?.items) && page.items.length ? page.items : def?.items || [],
    };
  }
  const pages = getSetting('faq_pages', {});
  const page = pages[key];
  if (!page) return DEFAULT_FAQ_PAGE[key] || null;
  const items = Array.isArray(page.items) && page.items.length ? page.items : DEFAULT_FAQ_PAGE[key]?.items || [];
  return { title: page.title || DEFAULT_FAQ_PAGE[key]?.title || '', items };
}

export function getSteps(locale) {
  const loc = localeValue(locale);
  if (loc === 'uz') {
    return db.prepare('SELECT id, visual, title, text, sort_order FROM steps ORDER BY sort_order ASC, id ASC').all();
  }
  const rows = ((getSetting('steps_i18n', {}) || {})[loc]) || (loc === 'ru' ? STEPS_RU : STEPS_EN);
  return rows.map((s, i) => ({ id: `${loc}-${s.visual || i}`, visual: s.visual, title: s.title, text: s.text, sort_order: i }));
}

export function getStepsAll() {
  return { uz: getSteps('uz'), ru: getSteps('ru'), en: getSteps('en') };
}

export function getFaqs(locale) {
  const loc = localeValue(locale);
  if (loc === 'uz') {
    return db.prepare('SELECT id, question, answer, sort_order FROM faqs ORDER BY sort_order ASC, id ASC').all();
  }
  const rows = ((getSetting('faqs_i18n', {}) || {})[loc]) || (loc === 'ru' ? FAQS_RU : FAQS_EN);
  return rows.map((f, i) => ({ id: `${loc}-${i}`, question: f.question, answer: f.answer, sort_order: i }));
}

export function getFaqsAll() {
  return { uz: getFaqs('uz'), ru: getFaqs('ru'), en: getFaqs('en') };
}

export function getUiOverrides() {
  return getSetting('ui_i18n', {}) || {};
}

// Interfeys matni: standart lug'at + admin panelda kiritilgan tarjimalar.
export function getT(locale) {
  const loc = normalizeLocale(locale);
  const over = (getUiOverrides()[loc]) || {};
  return (key, vars) => {
    let value = over[key] !== undefined && String(over[key]).trim() !== '' ? String(over[key]) : textValue(key, loc);
    if (vars) {
      for (const [k, v] of Object.entries(vars)) value = value.replaceAll(`{${k}}`, String(v));
    }
    return value;
  };
}

export function parsePageRow(row) {
  if (!row) return null;
  let titles = {};
  let seo = {};
  let blocks = [];
  try { titles = JSON.parse(row.titles || '{}') || {}; } catch { titles = {}; }
  try { seo = JSON.parse(row.seo || '{}') || {}; } catch { seo = {}; }
  try { blocks = JSON.parse(row.blocks || '[]') || []; } catch { blocks = []; }
  return { ...row, titles, seo, blocks };
}

export function getCustomPages({ onlyPublished = false, navOnly = false } = {}) {
  let sql = 'SELECT * FROM pages';
  const where = [];
  if (onlyPublished) where.push("status = 'published'");
  if (navOnly) where.push('nav_enabled = 1');
  if (where.length) sql += ' WHERE ' + where.join(' AND ');
  sql += ' ORDER BY nav_order ASC, id ASC';
  return db.prepare(sql).all().map(parsePageRow);
}

export function getCustomPageById(id) {
  return parsePageRow(db.prepare('SELECT * FROM pages WHERE id = ?').get(Number(id)));
}

export function getCustomPageBySlug(slug, { onlyPublished = false } = {}) {
  const row = db.prepare('SELECT * FROM pages WHERE slug = ?').get(String(slug || ''));
  const page = parsePageRow(row);
  if (!page) return null;
  if (onlyPublished && page.status !== 'published') return null;
  return page;
}

export function getTelegram() {
  return { botToken: '', chatId: '', ...getSetting('telegram', {}) };
}

export function getPublicVideos() {
  return db
    .prepare(
      `SELECT id, title, description, source_type, file_url, original_name, mime, size, youtube_id, poster_url, is_active, sort_order
       FROM videos WHERE is_visible = 1 ORDER BY is_active DESC, sort_order ASC, id DESC`
    )
    .all();
}

export function getAllVideos() {
  return db
    .prepare(
      `SELECT id, title, description, source_type, file_url, original_name, mime, size, youtube_id, poster_url, is_active, is_visible, sort_order, created_at
       FROM videos ORDER BY is_active DESC, sort_order ASC, id DESC`
    )
    .all();
}

export function getActiveVideo() {
  return db
    .prepare(
      `SELECT id, title, description, source_type, file_url, original_name, mime, size, youtube_id, poster_url, is_active, sort_order
       FROM videos WHERE is_visible = 1 ORDER BY is_active DESC, sort_order ASC, id DESC LIMIT 1`
    )
    .get();
}

// Yangiliktarjimalari: {"ru": {title, excerpt, content, seoTitle, seoDescription}, "en": {...}}
export function parseNewsI18n(row) {
  let raw = {};
  try {
    raw = JSON.parse(row?.i18n || '{}') || {};
  } catch {
    raw = {};
  }
  const out = {};
  for (const loc of ['ru', 'en']) {
    const src = raw && typeof raw[loc] === 'object' && raw[loc] ? raw[loc] : {};
    out[loc] = {
      title: String(src.title || ''),
      excerpt: String(src.excerpt || ''),
      content: String(src.content || ''),
      seoTitle: String(src.seoTitle || ''),
      seoDescription: String(src.seoDescription || ''),
    };
  }
  return out;
}

// Tanlangan tildagi yangilik maydonlari. Bo'sh tarjima o'zbekcha asl matnga qaytadi.
export function localizeNews(row, locale) {
  if (!row) return null;
  const loc = localeValue(locale);
  const i18n = parseNewsI18n(row);
  const pick = (trKey, baseKey) => {
    const val = loc !== 'uz' ? (i18n[loc][trKey] || '').trim() : '';
    return val || row[baseKey] || '';
  };
  return {
    id: row.id,
    slug: row.slug,
    cover_image: row.cover_image || '',
    status: row.status,
    published_at: row.published_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
    title: pick('title', 'title'),
    excerpt: pick('excerpt', 'excerpt'),
    content: pick('content', 'content'),
    seo_title: pick('seoTitle', 'seo_title'),
    seo_description: pick('seoDescription', 'seo_description'),
  };
}

export function getPublishedNews(locale, limit = 50) {
  const loc = localeValue(locale);
  const rows = db
    .prepare(
      `SELECT id, title, slug, excerpt, content, cover_image, published_at, created_at, updated_at, seo_title, seo_description, i18n
       FROM news WHERE status = 'published' AND published_at IS NOT NULL
       ORDER BY published_at DESC, id DESC LIMIT ?`
    )
    .all(limit);
  return rows.map((row) => localizeNews(row, loc));
}

export function getPublishedNewsBySlug(slug, locale) {
  const row = db
    .prepare("SELECT * FROM news WHERE slug = ? AND status = 'published' AND published_at IS NOT NULL")
    .get(String(slug || ''));
  return localizeNews(row, locale);
}

export function hasPublishedNews() {
  return Boolean(db.prepare("SELECT 1 FROM news WHERE status = 'published' AND published_at IS NOT NULL LIMIT 1").get());
}

export function getPublishedReviews() {
  return db
    .prepare('SELECT id, author, role, school, text, created_at FROM reviews WHERE published = 1 ORDER BY id DESC')
    .all();
}

export function getPublishedResults() {
  return db
    .prepare('SELECT id, title, school, held_on, students, note, created_at FROM results WHERE published = 1 ORDER BY held_on DESC, id DESC')
    .all();
}

export function getAdminCount() {
  return db.prepare('SELECT COUNT(*) AS c FROM admin_users').get().c;
}

export function getAdminByUsername(username) {
  return db.prepare('SELECT * FROM admin_users WHERE username = ?').get(String(username || '').trim().toLowerCase());
}
