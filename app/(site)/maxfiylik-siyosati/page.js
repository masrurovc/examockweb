import Link from 'next/link';
import { getContact, getT } from '../../../lib/db';
import { getLocale } from '../../../lib/locale';
import { seoMetadata } from '../../../lib/seo';
import { formatDate, telHref } from '../../../lib/utils';

export async function generateMetadata() {
  return seoMetadata('maxfiylik', '/maxfiylik-siyosati');
}

export default async function PrivacyPage() {
  const locale = await getLocale();
  const t = getT(locale);
  const contact = getContact();
  const updated = formatDate(new Date().toISOString(), locale);

  const lists = {
    s2: [t('privacy.s2_0'), t('privacy.s2_1'), t('privacy.s2_2')],
    s3: [t('privacy.s3_0'), t('privacy.s3_1'), t('privacy.s3_2'), t('privacy.s3_3')],
  };

  const blocks = [
    { h: t('privacy.s1_h'), p: t('privacy.s1_p') },
    { h: t('privacy.s2_h'), list: lists.s2 },
    { h: t('privacy.s3_h'), list: lists.s3 },
    { h: t('privacy.s4_h'), p: t('privacy.s4_p') },
    { h: t('privacy.s5_h'), p: t('privacy.s5_p') },
    { h: t('privacy.s6_h'), p: t('privacy.s6_p') },
    { h: t('privacy.s7_h'), p: t('privacy.s7_p') },
    { h: t('privacy.s8_h'), p: t('privacy.s8_p') },
    { h: t('privacy.s9_h'), p: t('privacy.s9_p') },
  ];

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <nav className="breadcrumb" aria-label={t('common.breadcrumb')}>
            <Link href="/">{t('common.home')}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{t('privacy.crumb')}</span>
          </nav>
          <div className="page-hero-inner" style={{ marginTop: 22 }}>
            <div>
              <p className="eyebrow">{t('privacy.eyebrow')}</p>
              <h1>{t('privacy.hero_title')}</h1>
              <p className="page-hero-lead">{t('privacy.hero_lead')}</p>
            </div>
            <div className="page-hero-aside">
              <span>{t('privacy.updated')}: {updated}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap-narrow privacy-prose">
          {blocks.map((b) => (
            <div key={b.h} className="privacy-block">
              <h2>{b.h}</h2>
              {b.p && <p>{b.p}</p>}
              {b.list && (
                <ul>
                  {b.list.map((li) => (
                    <li key={li}>{li}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          <div className="privacy-block">
            <h2>{t('privacy.s10_h')}</h2>
            <p>
              {t('privacy.s10_p')} <a href={telHref(contact.phone)}>{contact.phone}</a>{' '}
              {t('privacy.s10_or')} <a href={`mailto:${contact.email}`}>{contact.email}</a>.{' '}
              {t('privacy.s10_person')} {contact.ownerName}, {contact.address}.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
