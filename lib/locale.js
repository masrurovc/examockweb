import { cookies } from 'next/headers';
import { normalizeLocale } from './i18n';

export const LOCALE_COOKIE = 'examock_lang';

export async function getLocale() {
  try {
    const store = await cookies();
    return normalizeLocale(store.get(LOCALE_COOKIE)?.value);
  } catch {
    return 'uz';
  }
}

export function pick(value, locale, fallback = '') {
  if (value && typeof value === 'object') {
    const v = value[locale];
    if (typeof v === 'string' && v.trim() !== '') return v;
    if (typeof value.uz === 'string' && value.uz.trim() !== '') return value.uz;
    return fallback;
  }
  return typeof value === 'string' && value.trim() !== '' ? value : fallback;
}
