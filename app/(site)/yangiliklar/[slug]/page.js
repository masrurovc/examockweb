import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '../../../../components/JsonLd';
import { ArrowIcon } from '../../../../components/PhoneIcon';
import { getContact, getPublishedNewsBySlug, getSeo, getT } from '../../../../lib/db';
import { getLocale } from '../../../../lib/locale';
import { localeMeta } from '../../../../lib/i18n';
import { buildPageMetadata, absoluteUrl } from '../../../../lib/seo';
import { formatDate, renderMarkdown, telHref } from '../../../../lib/utils';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const locale = await getLocale();
  const t = getT(locale);
  const post = getPublishedNewsBySlug(slug, locale);
  if (!post) {
    return { title: `${t('news.not_found')} | ExaMock`, robots: { index: false, follow: false } };
  }
  const fallback = getSeo('yangiliklar', locale);
  return buildPageMetadata({
    title: post.seo_title || post.title,
    description: post.seo_description || post.excerpt || 'ExaMock',
    image: post.cover_image || fallback.image || '/og-image.jpg',
    path: `/yangiliklar/${post.slug}`,
    type: 'article',
    publishedTime: post.published_at || undefined,
    modifiedTime: post.updated_at || undefined,
    ogLocale: localeMeta(locale).ogLocale,
  });
}

export default async function NewsArticlePage({ params }) {
  const { slug } = await params;
  const locale = await getLocale();
  const t = getT(locale);
  const post = getPublishedNewsBySlug(slug, locale);
  if (!post) notFound();
  const contact = getContact();
  const html = renderMarkdown(post.content);

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: post.title,
    description: post.excerpt || post.seo_description || '',
    ...(post.cover_image ? { image: [absoluteUrl(post.cover_image)] } : {}),
    datePublished: post.published_at,
    dateModified: post.updated_at || post.published_at,
    inLanguage: localeMeta(locale).htmlLang,
    author: { '@type': 'Organization', name: 'ExaMock' },
    publisher: {
      '@type': 'Organization',
      name: 'ExaMock',
      logo: { '@type': 'ImageObject', url: absoluteUrl('/brand/icon-512.png') },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': absoluteUrl(`/yangiliklar/${post.slug}`) },
  };

  return (
    <>
      <JsonLd data={ld} />
      <article className="article">
        <header className="article-head">
          <div className="wrap-narrow">
            <nav className="breadcrumb" aria-label={t('common.breadcrumb')}>
              <Link href="/">{t('common.home')}</Link>
              <span aria-hidden="true">/</span>
              <Link href="/yangiliklar">{t('news.crumb')}</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{t('news.article_crumb')}</span>
            </nav>
            <time className="article-date" dateTime={post.published_at || undefined}>
              {formatDate(post.published_at, locale)}
            </time>
            <h1>{post.title}</h1>
            {post.excerpt && <p className="article-lead">{post.excerpt}</p>}
          </div>
        </header>

        {post.cover_image && (
          <div className="wrap article-cover-wrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.cover_image} alt={post.title} className="article-cover" width="1600" height="1000" />
          </div>
        )}

        <div className="wrap-narrow article-body">
          <div className="article-prose" dangerouslySetInnerHTML={{ __html: html }} />

          <div className="article-cta">
            <div>
              <p className="eyebrow">{t('news.cta_eyebrow')}</p>
              <h2>{t('news.cta_title')}</h2>
              <p>{t('news.cta_text')}</p>
            </div>
            <div className="article-cta-actions">
              <Link href="/ariza" className="btn btn-primary">{t('common.apply')} <ArrowIcon size={17} /></Link>
              <a href={telHref(contact.phone)} className="btn btn-outline">{t('common.call')}</a>
            </div>
          </div>

          <Link href="/yangiliklar" className="text-link article-back">
            <span aria-hidden="true">←</span> {t('news.all')}
          </Link>
        </div>
      </article>
    </>
  );
}
