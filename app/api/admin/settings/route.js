import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { db, getContact, getTelegram, getPricing, getTournament, getTournamentI18nAll, getSeo, getSeoAll, getSetting, setSettingValue, TOURNAMENT_TEXT_KEYS } from '../../../../lib/db';
import { SEO_PAGES, DEFAULT_SEO } from '../../../../lib/defaults';
import { requireAdminApi, readJson, cleanString, isValidHttpUrl, isValidMediaUrl, badRequest } from '../../../../lib/adminApi';
import { sanitizeSeo } from '../../../../lib/contentSanitize';
import { normalizeUzDate } from '../../../../lib/utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const TOURNAMENT_STATUSES = ['Rejalashtirilmoqda', 'Ro\'yxat ochiq', 'Yakunlangan'];

export async function POST(request) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const { data, error } = await readJson(request, 100_000);
  if (error) return badRequest('So\'rov noto\'g\'ri.');
  const key = String(data.key || '');
  const value = data.value;

  if (key === 'contact') {
    const current = getContact();
    const phone = cleanString(value?.phone ?? current.phone, 30);
    const email = cleanString(value?.email ?? current.email, 120);
    const address = cleanString(value?.address ?? current.address, 200);
    const region = cleanString(value?.region ?? current.region, 160);
    const ownerName = cleanString(value?.ownerName ?? current.ownerName, 160);
    const contactPerson = cleanString(value?.contactPerson ?? current.contactPerson, 120);
    const ownerRole = cleanString(value?.ownerRole ?? current.ownerRole, 100);
    let telegram = cleanString(value?.telegram ?? current.telegram, 300);
    let instagram = cleanString(value?.instagram ?? current.instagram, 300);
    if (phone.replace(/\D/g, '').length < 7) return badRequest('Telefon raqamini to\'g\'ri kiriting.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return badRequest('Email manzilini to\'g\'ri kiriting.');
    if (!address) return badRequest('Manzilni kiriting.');
    if (!ownerName) return badRequest('Loyiha egasining ismini kiriting.');
    if (!contactPerson) return badRequest('Raqam ostida chiqadigan ismni kiriting.');
    if (telegram && !isValidHttpUrl(telegram)) return badRequest('Telegram havolasi https:// bilan boshlansin.');
    if (instagram && !isValidHttpUrl(instagram)) return badRequest('Instagram havolasi https:// bilan boshlansin.');
    if (telegram) telegram = telegram.slice(0, 300);
    if (instagram) instagram = instagram.slice(0, 300);
    setSettingValue('contact', { phone, email, address, region, ownerName, contactPerson, ownerRole, telegram, instagram });
    revalidatePath('/', 'layout');
    return NextResponse.json({ ok: true, value: { phone, email, address, region, ownerName, contactPerson, ownerRole, telegram, instagram } });
  }

  if (key === 'pricing') {
    const text = cleanString(value?.text, 600);
    const note = cleanString(value?.note, 500);
    setSettingValue('pricing', { text, note });
    revalidatePath('/', 'layout');
    return NextResponse.json({ ok: true, value: { text, note } });
  }

  if (key === 'seo') {
    const allCurrent = getSeoAll();
    const multi = value && typeof value === 'object' && ('uz' in value || 'ru' in value || 'en' in value);
    // O'zbekcha: asosiy SEO sozlamalari. RU/EN: tarjima qiymatlari (bo'sh = standart tarjima).
    const uzInput = multi ? value.uz : value;
    const nextUz = sanitizeSeo(uzInput, allCurrent.uz);
    for (const page of SEO_PAGES) {
      const row = nextUz[page.key];
      if (!row.title) return badRequest(`${page.label}: sarlavhani kiriting.`);
      if (!row.description) return badRequest(`${page.label}: tavsifni kiriting.`);
      if (row.image && !isValidMediaUrl(row.image)) return badRequest(`${page.label}: ulashish rasmi noto'g'ri.`);
      if (row.image && !/\.(webp|jpe?g|png)$/i.test(row.image)) return badRequest(`${page.label}: rasm formati noto'g'ri.`);
    }
    setSettingValue('seo', nextUz);
    if (multi) {
      const prevI18n = getSetting('seo_i18n', {}) || {};
      const nextI18n = {};
      for (const loc of ['ru', 'en']) {
        nextI18n[loc] = {};
        const src = value[loc] && typeof value[loc] === 'object' ? value[loc] : {};
        for (const page of SEO_PAGES) {
          const inc = src[page.key] && typeof src[page.key] === 'object' ? src[page.key] : {};
          const prevRow = prevI18n?.[loc]?.[page.key] || {};
          const title = cleanString(inc.title !== undefined ? inc.title : prevRow.title ?? '', 180);
          const description = cleanString(inc.description !== undefined ? inc.description : prevRow.description ?? '', 500);
          nextI18n[loc][page.key] = { title, description };
        }
      }
      setSettingValue('seo_i18n', nextI18n);
    }
    revalidatePath('/', 'layout');
    return NextResponse.json({ ok: true, value: getSeoAll() });
  }

  if (key === 'telegram') {
    const current = getTelegram();
    let botToken = current.botToken;
    if (value && Object.prototype.hasOwnProperty.call(value, 'botToken')) {
      const incoming = String(value.botToken ?? '').trim();
      if (incoming === '') botToken = '';
      else if (/^\d{6,15}:[A-Za-z0-9_-]{20,}$/.test(incoming)) botToken = incoming;
      else return badRequest('Bot tokeni noto\'g\'ri ko\'rinishda. BotFather bergan tokenni to\'liq kiriting.');
    }
    let chatId = cleanString(value?.chatId ?? current.chatId, 80);
    if (chatId && !/^(-?\d{5,20}|@[A-Za-z0-9_]{4,64})$/.test(chatId)) {
      return badRequest('Chat ID raqam (masalan 123456789) yoki @kanal_nomi bo\'lishi kerak.');
    }
    setSettingValue('telegram', { botToken, chatId });
    return NextResponse.json({
      ok: true,
      value: { tokenSet: Boolean(botToken), chatId },
    });
  }

  if (key === 'tournament') {
    const current = getTournament();
    const title = cleanString(value?.title ?? current.title, 220);
    const subtitle = cleanString(value?.subtitle ?? current.subtitle, 300);
    const date = normalizeUzDate(value?.date ?? current.date);
    const deadline = normalizeUzDate(value?.deadline ?? current.deadline);
    const location = cleanString(value?.location ?? current.location, 200);
    const status = cleanString(value?.status ?? current.status, 80);
    const description = cleanString(value?.description ?? current.description, 6000);
    const sponsorNote = cleanString(value?.sponsorNote ?? current.sponsorNote, 600);
    if (!title) return badRequest('Turnir nomini kiriting.');
    if (date && deadline && deadline > date) return badRequest('Ariza muddati turnir sanasidan kech bo\'lmasin.');
    const sponsorsIn = Array.isArray(value?.sponsors) ? value.sponsors : current.sponsors;
    const sponsors = [];
    for (const sp of sponsorsIn.slice(0, 16)) {
      if (!sp || typeof sp !== 'object') continue;
      const name = cleanString(sp.name, 160);
      const logo = cleanString(sp.logo, 300);
      if (!name && !logo) continue;
      if (logo && !isValidMediaUrl(logo)) return badRequest('Homiylik logotipi manzili noto\'g\'ri.');
      if (!logo) return badRequest('Har bir homiy uchun logo yuklang.');
      sponsors.push({ name: name || 'Homiy', logo });
    }
    setSettingValue('tournament', { title, subtitle, date, deadline, location, status, description, sponsorNote, sponsors });
    // Ruscha va inglizcha matnlar (bo'sh maydon = standart tarjima ishlatiladi).
    if (value && typeof value === 'object' && value.i18n && typeof value.i18n === 'object') {
      const prev = getSetting('tournament_i18n', {}) || {};
      const limits = { title: 220, subtitle: 300, location: 200, description: 6000, sponsorNote: 600 };
      const nextI18n = {};
      for (const loc of ['ru', 'en']) {
        nextI18n[loc] = {};
        const src = value.i18n[loc] && typeof value.i18n[loc] === 'object' ? value.i18n[loc] : {};
        for (const field of TOURNAMENT_TEXT_KEYS) {
          const raw = src[field] !== undefined ? src[field] : prev?.[loc]?.[field] ?? '';
          nextI18n[loc][field] = cleanString(raw, limits[field]);
        }
      }
      setSettingValue('tournament_i18n', nextI18n);
    }
    revalidatePath('/', 'layout');
    return NextResponse.json({
      ok: true,
      value: { title, subtitle, date, deadline, location, status, description, sponsorNote, sponsors, i18n: getTournamentI18nAll() },
    });
  }

  return badRequest('Noma\'lum sozlama.');
}

export async function GET() {
  return badRequest('Method not allowed', 405);
}
