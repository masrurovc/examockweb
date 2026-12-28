import { SITE_URL } from './defaults';
import { getSeo } from './db';
import { getLocale } from './locale';
import { localeMeta } from './i18n';

const DEFAULT_OG = '/og-image.jpg';

export function absoluteUrl(pathOrUrl = '/') {
  try {
    return new URL(pathOrUrl, SITE_URL).toString();
  } catch {
    return `${SITE_URL}${pathOrUrl}`;
  }
}

export function buildPageMetadata({ title, description, image, path = '/', type = 'website', publishedTime, modifiedTime, noindex = false, ogLocale = 'uz_UZ' }) {
  const img = absoluteUrl(image || DEFAULT_OG);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    robots: noindex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      type,
      locale: ogLocale,
      url: path,
      siteName: 'ExaMock',
      title,
      description,
      images: [{ url: img, width: 1200, height: 630, alt: title }],
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [img],
    },
  };
}

export async function seoMetadata(key, path, overrides = {}) {
  const locale = await getLocale();
  const seo = getSeo(key, locale);
  return buildPageMetadata({
    title: overrides.title || seo.title,
    description: overrides.description || seo.description,
    image: overrides.image || seo.image || DEFAULT_OG,
    path,
    ogLocale: localeMeta(locale).ogLocale,
    ...overrides,
  });
}
