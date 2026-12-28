import Link from 'next/link';
import Reveal from '../../../components/Reveal';
import BookletDemo from '../../../components/BookletDemo';
import JsonLd from '../../../components/JsonLd';
import { ArrowIcon, CheckIcon, PhoneIcon } from '../../../components/PhoneIcon';
import { getContact, getContent, getFaqPage, getT } from '../../../lib/db';
import { getLocale } from '../../../lib/locale';
import { seoMetadata } from '../../../lib/seo';
import { breadcrumbSchema, faqSchema, serviceSchema } from '../../../lib/schema';
import { telHref, formatPhoneUz } from '../../../lib/utils';

export async function generateMetadata() {
  return seoMetadata('milliy', '/milliy-sertifikat-mock-test');
}

export default async function MilliyPage() {
  const locale = await getLocale();
  const t = getT(locale);
  const contact = getContact();
  const faqs = getFaqPage('milliy', locale);
  const content = getContent(locale);
  const applyHref = `/ariza?mavzu=${encodeURIComponent("Mock test o'tkazish")}`;

  const ld = [
    serviceSchema({
      name: 'Milliy sertifikat formatidagi mock imtihon',
      description: t('milliy.hero_lead'),
      url: '/milliy-sertifikat-mock-test',
      contact,
    }),
    faqSchema(faqs?.items || []),
    breadcrumbSchema([
      { name: t('common.home'), path: '/' },
      { name: t('milliy.crumb'), path: '/milliy-sertifikat-mock-test' },
    ]),
  ];

  const pillars = [
    { n: '01', t: t('milliy.pillar_0_t'), d: t('milliy.pillar_0_d') },
    { n: '02', t: t('milliy.pillar_1_t'), d: t('milliy.pillar_1_d') },
    { n: '03', t: t('milliy.pillar_2_t'), d: t('milliy.pillar_2_d') },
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
            <span aria-current="page">{t('milliy.crumb')}</span>
          </nav>
          <div className="page-hero-inner" style={{ marginTop: 22 }}>
            <div>
              <p className="eyebrow">{t('milliy.eyebrow')}</p>
              <h1>{t('milliy.hero_title')}</h1>
              <p className="page-hero-lead">{t('milliy.hero_lead')}</p>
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
              <span>{t('milliy.aside_1')}</span>
              <span>{t('milliy.aside_2')}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head split">
            <Reveal>
              <p className="eyebrow">{t('milliy.skills_eyebrow')}</p>
              <h2>{t('milliy.skills_title')}</h2>
            </Reveal>
            <Reveal as="p" className="lead" delay={90}>
              {t('milliy.skills_lead')}
            </Reveal>
          </div>
          <div className="pillar-grid">
            {pillars.map((p, i) => (
              <Reveal as="article" key={p.n} className="pillar" delay={i * 80}>
                <span className="pillar-num">{p.n}</span>
                <h3>{p.t}</h3>
                <p>{p.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section book-section">
        <div className="wrap book-layout">
          <div className="book-copy">
            <Reveal as="p" className="eyebrow">{content.book.eyebrow}</Reveal>
            <Reveal as="h2" delay={60}>{content.book.title}</Reveal>
            <Reveal as="p" className="lead" delay={110}>{content.book.lead}</Reveal>
            <Reveal className="book-note" delay={150}>
              <p>{content.book.hint}</p>
              <span>{content.book.note}</span>
            </Reveal>
            <Reveal delay={190}>
              <ul className="landing-checks landing-checks--tight">
                <li><CheckIcon size={17} strokeWidth={2.4} /> {t('milliy.check_0')}</li>
                <li><CheckIcon size={17} strokeWidth={2.4} /> {t('milliy.check_1')}</li>
                <li><CheckIcon size={17} strokeWidth={2.4} /> {t('milliy.check_2')}</li>
              </ul>
            </Reveal>
          </div>
          <Reveal className="book-visual" delay={120}>
            <BookletDemo />
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap overview-grid">
          <Reveal className="overview-copy">
            <p className="eyebrow">{t('milliy.after_eyebrow')}</p>
            <h2>{t('milliy.after_title')}</h2>
            <p className="lead">{t('milliy.after_lead')}</p>
            <ul className="landing-checks">
              <li><CheckIcon size={17} strokeWidth={2.4} /> <span>{t('milliy.after_0')}</span></li>
              <li><CheckIcon size={17} strokeWidth={2.4} /> <span>{t('milliy.after_1')}</span></li>
              <li><CheckIcon size={17} strokeWidth={2.4} /> <span>{t('milliy.after_2')}</span></li>
            </ul>
          </Reveal>
          <Reveal className="overview-facts" delay={100}>
            <span className="facts-tag">{t('milliy.facts_tag')}</span>
            <dl className="facts-list">
              <div>
                <dt>{t('milliy.fact_tasks')}</dt>
                <dd>{t('milliy.fact_tasks_v')}</dd>
              </div>
              <div>
                <dt>{t('milliy.fact_book')}</dt>
                <dd>{t('milliy.fact_book_v')}</dd>
              </div>
              <div>
                <dt>{t('milliy.fact_reg')}</dt>
                <dd>{t('milliy.fact_reg_v')}</dd>
              </div>
              <div>
                <dt>{t('milliy.fact_place')}</dt>
                <dd>{t('milliy.fact_place_v')}</dd>
              </div>
              <div>
                <dt>{t('milliy.fact_result')}</dt>
                <dd>{t('milliy.fact_result_v')}</dd>
              </div>
            </dl>
            <p className="facts-note">{t('milliy.fact_note')}</p>
          </Reveal>
        </div>
      </section>

      {faqs && (
        <section className="section landing-band">
          <div className="wrap-narrow">
            <Reveal className="landing-faq-head">
              <p className="eyebrow">{t('milliy.faq_eyebrow')}</p>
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
              <p className="eyebrow eyebrow--light">{t('milliy.cta_eyebrow')}</p>
              <h2>{t('milliy.cta_title')}</h2>
              <p>{t('milliy.cta_text')}</p>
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
