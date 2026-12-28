import Link from 'next/link';
import LogoMark from '../../../components/LogoMark';
import Reveal from '../../../components/Reveal';
import { ArrowIcon } from '../../../components/PhoneIcon';
import { getPublishedNews, getT } from '../../../lib/db';
import { getLocale } from '../../../lib/locale';
import { seoMetadata } from '../../../lib/seo';
import { formatDate } from '../../../lib/utils';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const locale = await getLocale();
  const news = getPublishedNews(locale, 1);
  return seoMetadata('yangiliklar', '/yangiliklar', { noindex: news.length === 0 });
}

function Cover({ news }) {
  return (
    <div className="news-cover">
      {news.cover_image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={news.cover_image} alt="" loading="lazy" decoding="async" />
      ) : (
        <span className="news-cover-fallback">
          <LogoMark size={64} title="" />
        </span>
      )}
    </div>
  );
}

export default async function NewsPage() {
  const locale = await getLocale();
  const t = getT(locale);
  const news = getPublishedNews(locale, 60);
  const [feature, ...rest] = news;

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <nav className="breadcrumb" aria-label={t('common.breadcrumb')}>
            <Link href="/">{t('common.home')}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{t('news.crumb')}</span>
          </nav>
          <div className="page-hero-inner" style={{ marginTop: 22 }}>
            <div>
              <p className="eyebrow">{t('news.eyebrow')}</p>
              <h1>{t('news.title')}</h1>
              <p className="page-hero-lead">{t('news.lead')}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          {news.length === 0 ? (
            <div className="aempty news-empty">
              <strong>{t('news.empty_title')}</strong>
              <p>{t('news.empty_text')}</p>
              <Link href="/" className="btn btn-outline" style={{ marginTop: 16 }}>{t('common.back_home')}</Link>
            </div>
          ) : (
            <>
              <Reveal as="article" className="news-feature">
                <Link href={`/yangiliklar/${feature.slug}`} className="news-feature-cover" aria-label={feature.title}>
                  <Cover news={feature} />
                </Link>
                <div className="news-feature-body">
                  <time className="news-date" dateTime={feature.published_at || undefined}>
                    {formatDate(feature.published_at, locale)}
                  </time>
                  <h2>
                    <Link href={`/yangiliklar/${feature.slug}`}>{feature.title}</Link>
                  </h2>
                  {feature.excerpt && <p>{feature.excerpt}</p>}
                  <Link href={`/yangiliklar/${feature.slug}`} className="btn btn-primary">
                    {t('news.read_more')} <ArrowIcon size={17} />
                  </Link>
                </div>
              </Reveal>

              {rest.length > 0 && (
                <div className="news-grid">
                  {rest.map((item, i) => (
                    <Reveal as="article" key={item.id} className="news-card" delay={(i % 3) * 70}>
                      <Link href={`/yangiliklar/${item.slug}`} className="news-card-cover" aria-label={item.title}>
                        <Cover news={item} />
                      </Link>
                      <div className="news-card-body">
                        <time className="news-date" dateTime={item.published_at || undefined}>
                          {formatDate(item.published_at, locale)}
                        </time>
                        <h3>
                          <Link href={`/yangiliklar/${item.slug}`}>{item.title}</Link>
                        </h3>
                        {item.excerpt && <p>{item.excerpt}</p>}
                        <Link href={`/yangiliklar/${item.slug}`} className="text-link news-more">
                          {t('common.learn_more')} <ArrowIcon size={15} />
                        </Link>
                      </div>
                    </Reveal>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
