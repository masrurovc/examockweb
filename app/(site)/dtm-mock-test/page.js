import Link from 'next/link';
import Reveal from '../../../components/Reveal';
import JsonLd from '../../../components/JsonLd';
import { ArrowIcon, CheckIcon, PhoneIcon } from '../../../components/PhoneIcon';
import { getContact, getFaqPage, getPricing, getT } from '../../../lib/db';
import { PRICING_FALLBACK_I18N } from '../../../lib/content-i18n';
import { getLocale } from '../../../lib/locale';
import { seoMetadata } from '../../../lib/seo';
import { breadcrumbSchema, faqSchema, serviceSchema } from '../../../lib/schema';
import { telHref, formatPhoneUz } from '../../../lib/utils';

export async function generateMetadata() {
  return seoMetadata('dtm', '/dtm-mock-test');
}

export default async function DtmPage() {
  const locale = await getLocale();
  const t = getT(locale);
  const contact = getContact();
  const faqs = getFaqPage('dtm', locale);
  const pricing = getPricing(locale);
  const priceText = pricing.text?.trim() || PRICING_FALLBACK_I18N[locale];
  const applyHref = `/ariza?mavzu=${encodeURIComponent("Mock test o'tkazish")}`;

  const ld = [
    serviceSchema({
      name: 'DTM formatidagi mock test',
      description: t('dtm.hero_lead'),
      url: '/dtm-mock-test',
      contact,
    }),
    faqSchema(faqs?.items || []),
    breadcrumbSchema([
      { name: t('common.home'), path: '/' },
      { name: t('dtm.crumb'), path: '/dtm-mock-test' },
    ]),
  ];

  const steps = [
    { n: '01', t: t('dtm.step_0_t'), d: t('dtm.step_0_d') },
    { n: '02', t: t('dtm.step_1_t'), d: t('dtm.step_1_d') },
    { n: '03', t: t('dtm.step_2_t'), d: t('dtm.step_2_d') },
    { n: '04', t: t('dtm.step_3_t'), d: t('dtm.step_3_d') },
  ];

  const audience = [
    { t: t('dtm.aud_0_t'), d: t('dtm.aud_0_d') },
    { t: t('dtm.aud_1_t'), d: t('dtm.aud_1_d') },
    { t: t('dtm.aud_2_t'), d: t('dtm.aud_2_d') },
  ];

  return (
    <>
      {ld.map((x, i) => (
        <JsonLd key={i} data={x} />
      ))}

      <section className="page-hero">
        <div className="wrap">
          <nav className="breadcrumb" aria-label={t('common.breadcrumb')}>
            <Link href="/">{t('common.home')}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{t('dtm.crumb')}</span>
          </nav>
          <div className="page-hero-inner" style={{ marginTop: 22 }}>
            <div>
              <p className="eyebrow">{t('dtm.eyebrow')}</p>
              <h1>{t('dtm.hero_title')}</h1>
              <p className="page-hero-lead">{t('dtm.hero_lead')}</p>
              <div className="landing-actions">
                <Link href={applyHref} className="btn btn-primary btn-lg">
                  {t('common.apply')} <ArrowIcon />
                </Link>
                <a href={telHref(contact.phone)} className="btn btn-outline btn-lg">
                  <PhoneIcon size={18} /> {formatPhoneUz(contact.phone) || contact.phone}
                </a>
              </div>
            </div>
            <div className="page-hero-aside">
              <span>{t('dtm.aside_1')}</span>
              <span>{t('dtm.aside_2')}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap overview-grid">
          <Reveal className="overview-copy">
            <p className="eyebrow">{t('dtm.why_eyebrow')}</p>
            <h2>{t('dtm.why_title')}</h2>
            <p className="lead">{t('dtm.why_lead')}</p>
            <p>{t('dtm.why_text')}</p>
            <ul className="landing-checks">
              <li><CheckIcon size={17} strokeWidth={2.4} /> {t('dtm.check_0')}</li>
              <li><CheckIcon size={17} strokeWidth={2.4} /> {t('dtm.check_1')}</li>
              <li><CheckIcon size={17} strokeWidth={2.4} /> {t('dtm.check_2')}</li>
            </ul>
          </Reveal>

          <Reveal className="overview-facts" delay={100}>
            <span className="facts-tag">{t('dtm.facts_tag')}</span>
            <dl className="facts-list">
              <div>
                <dt>{t('dtm.fact_format')}</dt>
                <dd>{t('dtm.fact_format_v')}</dd>
              </div>
              <div>
                <dt>{t('dtm.fact_place')}</dt>
                <dd>{t('dtm.fact_place_v')}</dd>
              </div>
              <div>
                <dt>{t('dtm.fact_who')}</dt>
                <dd>{t('dtm.fact_who_v')}</dd>
              </div>
              <div>
                <dt>{t('dtm.fact_result')}</dt>
                <dd>{t('dtm.fact_result_v')}</dd>
              </div>
              <div>
                <dt>{t('dtm.fact_price')}</dt>
                <dd>{priceText}</dd>
              </div>
            </dl>
            <p className="facts-note">{t('dtm.fact_note')}</p>
          </Reveal>
        </div>
      </section>

      <section className="section landing-band">
        <div className="wrap">
          <div className="section-head split">
            <Reveal>
              <p className="eyebrow">{t('dtm.how_eyebrow')}</p>
              <h2>{t('dtm.how_title')}</h2>
            </Reveal>
            <Reveal as="p" className="lead" delay={90}>
              {t('dtm.how_lead')}
            </Reveal>
          </div>
          <ol className="lstep-grid">
            {steps.map((s, i) => (
              <Reveal as="li" key={s.n} className="lstep" delay={i * 70}>
                <span className="lstep-num">{s.n}</span>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="wrap audience-grid">
          <Reveal>
            <p className="eyebrow">{t('dtm.aud_eyebrow')}</p>
            <h2>{t('dtm.aud_title')}</h2>
          </Reveal>
          <ul className="audience-list">
            {audience.map((item, i) => (
              <Reveal as="li" key={item.t} delay={i * 70}>
                <span className="audience-num">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{item.t}</h3>
                  <p>{item.d}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {faqs && (
        <section className="section landing-band">
          <div className="wrap-narrow">
            <Reveal className="landing-faq-head">
              <p className="eyebrow">{t('dtm.faq_eyebrow')}</p>
              <h2>{faqs.title}</h2>
            </Reveal>
            <div className="faq-list landing-faq-list">
              {faqs.items.map((f, i) => (
                <details key={i} className="faq-item" open={i === 0}>
                  <summary>
                    <span className="faq-qnum">{String(i + 1).padStart(2, '0')}</span>
                    <span className="faq-question">{f.question}</span>
                    <span className="faq-toggle" aria-hidden="true">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                      </svg>
                    </span>
                  </summary>
                  <div className="faq-answer"><p>{f.answer}</p></div>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section cta-section">
        <div className="wrap">
          <Reveal className="cta-band">
            <div>
              <p className="eyebrow eyebrow--light">{t('dtm.cta_eyebrow')}</p>
              <h2>{t('dtm.cta_title')}</h2>
              <p>{t('dtm.cta_text')}</p>
            </div>
            <div className="cta-band-actions">
              <Link href={applyHref} className="btn btn-light btn-lg">{t('common.apply')} <ArrowIcon /></Link>
              <a href={telHref(contact.phone)} className="btn btn-ghost-light btn-lg"><PhoneIcon size={18} /> {t('common.call')}</a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
