import { notFound } from 'next/navigation';
import CustomPageView from '../../../components/CustomPageView';
import { getCustomPageBySlug, getContact, getT } from '../../../lib/db';
import { getLocale } from '../../../lib/locale';
import { formUi } from '../../../lib/i18n';
import { buildPageMetadata } from '../../../lib/seo';

export const dynamic = 'force-dynamic';

function resolvePage(slugParts) {
  if (!Array.isArray(slugParts) || slugParts.length !== 1) return null;
  return getCustomPageBySlug(slugParts[0], { onlyPublished: true });
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = resolvePage(slug);
  if (!page) return { title: '404 | ExaMock', robots: { index: false, follow: false } };
  const locale = await getLocale();
  const seo = page.seo?.[locale] || {};
  const fallbackTitle = page.titles?.[locale] || page.titles?.uz || page.slug;
  const fallbackDesc = page.titles?.[locale] || page.titles?.uz || '';
  return buildPageMetadata({
    title: seo.title || `${fallbackTitle} | ExaMock`,
    description: seo.description || fallbackDesc,
    path: `/${page.slug}`,
    image: '/og-image.jpg',
  });
}

export default async function CustomPage({ params }) {
  const { slug } = await params;
  const page = resolvePage(slug);
  if (!page) notFound();
  const locale = await getLocale();
  const t = getT(locale);
  const contact = getContact();
  return <CustomPageView page={page} locale={locale} t={t} contact={contact} formLabels={formUi(t)} />;
}
