import { NextResponse } from 'next/server';
import { getUiOverrides, setSettingValue } from '../../../../lib/db';
import { TEXT, normalizeLocale } from '../../../../lib/i18n';
import { requireAdminApi, readJson, cleanString, badRequest } from '../../../../lib/adminApi';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  return NextResponse.json({ overrides: getUiOverrides() });
}

export async function PUT(request) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const { data, error } = await readJson(request, 800_000);
  if (error) return badRequest('So\'rov hajmi juda katta yoki noto\'g\'ri.');

  const locale = normalizeLocale(data.locale);
  const incoming = data.values && typeof data.values === 'object' ? data.values : {};
  const cleaned = {};
  let count = 0;
  for (const key of Object.keys(TEXT)) {
    if (!Object.prototype.hasOwnProperty.call(incoming, key)) continue;
    const value = cleanString(incoming[key], 4000);
    if (!value) continue;
    cleaned[key] = value;
    count += 1;
  }

  const all = { ...getUiOverrides() };
  if (Object.keys(cleaned).length > 0) all[locale] = cleaned;
  else delete all[locale];
  setSettingValue('ui_i18n', all);

  return NextResponse.json({ ok: true, locale, overrides: all, saved: count });
}
