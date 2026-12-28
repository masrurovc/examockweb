import { NextResponse } from 'next/server';
import {
  db,
  getContent,
  getContentAll,
  getSteps,
  getStepsAll,
  getFaqs,
  getFaqsAll,
  setSettingValue,
  getSetting,
} from '../../../../lib/db';
import { normalizeLocale } from '../../../../lib/i18n';
import { requireAdminApi, readJson, badRequest } from '../../../../lib/adminApi';
import { sanitizeContent, sanitizeSteps, sanitizeFaqs } from '../../../../lib/contentSanitize';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PUT(request) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const { data, error } = await readJson(request, 400_000);
  if (error) return badRequest('So\'rov hajmi juda katta yoki noto\'g\'ri.');

  const locale = normalizeLocale(data.locale);
  const existingSteps = getSteps(locale);
  const nextContent = data.content !== undefined ? sanitizeContent(data.content) : getContent(locale);
  const nextSteps = data.steps !== undefined ? sanitizeSteps(data.steps, existingSteps) : null;
  const nextFaqs = data.faqs !== undefined ? sanitizeFaqs(data.faqs) : null;
  if (data.faqs !== undefined && nextFaqs !== null && nextFaqs.length === 0) {
    return badRequest('Kamida bitta savol-javob qoldiring.');
  }

  const tx = db.transaction(() => {
    if (locale === 'uz') {
      if (data.content !== undefined) setSettingValue('content', nextContent);
      if (nextSteps) {
        db.prepare('DELETE FROM steps').run();
        const ins = db.prepare('INSERT INTO steps (visual, title, text, sort_order) VALUES (?, ?, ?, ?)');
        nextSteps.forEach((s, i) => ins.run(s.visual, s.title, s.text, i));
      }
      if (nextFaqs) {
        db.prepare('DELETE FROM faqs').run();
        const ins = db.prepare('INSERT INTO faqs (question, answer, sort_order) VALUES (?, ?, ?)');
        nextFaqs.forEach((f, i) => ins.run(f.question, f.answer, i));
      }
      return;
    }

    const contentAll = { ...(getSetting('content_i18n', {}) || {}) };
    contentAll[locale] = nextContent;
    setSettingValue('content_i18n', contentAll);

    if (nextSteps) {
      const stepsAll = { ...(getSetting('steps_i18n', {}) || {}) };
      stepsAll[locale] = nextSteps;
      setSettingValue('steps_i18n', stepsAll);
    }
    if (nextFaqs) {
      const faqsAll = { ...(getSetting('faqs_i18n', {}) || {}) };
      faqsAll[locale] = nextFaqs;
      setSettingValue('faqs_i18n', faqsAll);
    }
  });
  tx();

  return NextResponse.json({
    ok: true,
    locale,
    content: getContentAll(),
    steps: getStepsAll(),
    faqs: getFaqsAll(),
  });
}
