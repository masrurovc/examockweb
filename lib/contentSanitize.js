import { DEFAULT_CONTENT, DEFAULT_SEO, SEO_PAGES, APPLICATION_TOPICS } from './defaults';
import { cleanString } from './adminApi';

const STEP_VISUALS = ['apply', 'bot', 'exam', 'check', 'result'];

export function sanitizeContent(input) {
  const src = input && typeof input === 'object' ? input : {};
  const out = {};
  for (const section of Object.keys(DEFAULT_CONTENT)) {
    const base = DEFAULT_CONTENT[section];
    const inc = src[section] && typeof src[section] === 'object' ? src[section] : {};
    out[section] = {};
    for (const key of Object.keys(base)) {
      const baseVal = base[key];
      if (Array.isArray(baseVal)) {
        const arr = Array.isArray(inc[key]) ? inc[key] : baseVal;
        out[section][key] = arr
          .slice(0, 8)
          .map((v) => cleanString(v, 320))
          .filter(Boolean);
        if (out[section][key].length === 0) out[section][key] = baseVal;
      } else if (typeof baseVal === 'string') {
        const raw = inc[key];
        out[section][key] = cleanString(raw === undefined ? baseVal : raw, 2500);
      }
    }
  }
  return out;
}

export function sanitizeSteps(input, existing) {
  if (!Array.isArray(input)) return null;
  const existingMap = new Map(existing.map((s) => [s.visual, s]));
  const seen = new Set();
  const out = [];
  for (const item of input) {
    if (!item || typeof item !== 'object') continue;
    const visual = STEP_VISUALS.includes(item.visual) ? item.visual : null;
    if (!visual || seen.has(visual) || !existingMap.has(visual)) continue;
    seen.add(visual);
    out.push({
      visual,
      title: cleanString(item.title, 180) || existingMap.get(visual).title,
      text: cleanString(item.text, 900) || existingMap.get(visual).text,
    });
  }
  // Mavjud besh bosqichning barchasi saqlanadi.
  for (const s of existing) {
    if (!seen.has(s.visual)) out.push({ visual: s.visual, title: s.title, text: s.text });
  }
  return out.slice(0, 8);
}

export function sanitizeFaqs(input) {
  if (!Array.isArray(input)) return null;
  const out = [];
  for (const item of input) {
    if (!item || typeof item !== 'object') continue;
    const question = cleanString(item.question, 320);
    const answer = cleanString(item.answer, 4000);
    if (question.length < 3 || answer.length < 3) continue;
    out.push({ question, answer });
    if (out.length >= 40) break;
  }
  return out;
}

export function sanitizeSeo(input, current) {
  const out = { ...current };
  if (!input || typeof input !== 'object') return out;
  for (const page of SEO_PAGES) {
    if (!input[page.key]) continue;
    const incoming = input[page.key];
    out[page.key] = {
      title: cleanString(incoming.title ?? current[page.key]?.title ?? DEFAULT_SEO[page.key].title, 180),
      description: cleanString(incoming.description ?? current[page.key]?.description ?? DEFAULT_SEO[page.key].description, 500),
      image: cleanString(incoming.image ?? current[page.key]?.image ?? '', 300),
    };
  }
  return out;
}

// Yangiliktarjimalari (ru/en). Har bir maydon tozalanadi; bo'sh maydon = o'zbekcha matn.
export function sanitizeNewsI18n(input, existing = {}) {
  const src = input && typeof input === 'object' ? input : {};
  const out = {};
  for (const loc of ['ru', 'en']) {
    const prev = existing && typeof existing[loc] === 'object' && existing[loc] ? existing[loc] : {};
    const inc = src[loc] && typeof src[loc] === 'object' ? src[loc] : null;
    const pick = (key, max) => cleanString(inc ? inc[key] ?? '' : prev[key] ?? '', max);
    out[loc] = {
      title: pick('title', 200),
      excerpt: pick('excerpt', 700),
      content: pick('content', 60_000),
      seoTitle: pick('seoTitle', 200),
      seoDescription: pick('seoDescription', 500),
    };
  }
  return out;
}

export { STEP_VISUALS, APPLICATION_TOPICS, SEO_PAGES };
