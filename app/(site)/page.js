import Link from 'next/link';
import { Suspense } from 'react';
import Reveal from '../../components/Reveal';
import LogoMark from '../../components/LogoMark';
import HeroShowcase from '../../components/HeroShowcase';
import DemoPlayer from '../../components/DemoPlayer';
import BookletDemo from '../../components/BookletDemo';
import SchoolReport from '../../components/SchoolReport';
import StepVisual from '../../components/StepVisual';
import ApplicationForm from '../../components/ApplicationForm';
import JsonLd from '../../components/JsonLd';
import { ArrowIcon, CheckIcon, MailIcon, PhoneIcon, PinIcon, PlayIcon } from '../../components/PhoneIcon';
import {
  getContent,
  getSteps,
  getFaqs,
  getContact,
  getTournament,
  getPricing,
  getPublicVideos,
  getPublishedReviews,
  getPublishedResults,
  getT,
} from '../../lib/db';
import { getLocale } from '../../lib/locale';
import { formUi } from '../../lib/i18n';
import { PRICING_FALLBACK_I18N } from '../../lib/content-i18n';
import { seoMetadata } from '../../lib/seo';
import { organizationSchema, websiteSchema, faqSchema, videoSchema } from '../../lib/schema';
import { formatDate, formatPhoneUz, telHref } from '../../lib/utils';

export async function generateMetadata() {
  return seoMetadata('home', '/');
}

export default async function HomePage() {
  const locale = await getLocale();
  const t = getT(locale);
  const content = getContent(locale);
  const steps = getSteps(locale);
  const faqs = getFaqs(locale);
  const contact = getContact();
  const tournament = getTournament(locale);
  const pricing = getPricing(locale);
  const videos = getPublicVideos();
  const reviews = getPublishedReviews();
  const results = getPublishedResults();
  const priceText = pricing.text?.trim() || PRICING_FALLBACK_I18N[locale];
  const hasTrust = reviews.length > 0 || results.length > 0;
  const statusLabels = { 'Rejalashtirilmoqda': t('turnir.planned'), "Ro'yxat ochiq": t('turnir.open'), 'Yakunlangan': t('turnir.finished') };
  const tourStatus = statusLabels[tournament.status] || tournament.status || t('turnir.planned');
  const joinHref = `/ariza?mavzu=${encodeURIComponent('Turnirda qatnashish')}`;
  const heroLabels = {
    stageKicker: t('hero.stage_kicker'),
    stageBadge: t('hero.stage_badge'),
    bookT: t('hero.book_t'),
    bookD: t('hero.book_d'),
    resultT: t('hero.result_t'),
    resultD: t('hero.result_d'),
    flow: [0, 1, 2, 3].map((i) => ({ t: t(`hero.flow_${i}_t`), d: t(`hero.flow_${i}_d`) })),
  };

  const gets = [
    { n: '01', title: t('home.gets_0_t'), text: t('home.gets_0_d') },
    { n: '02', title: t('home.gets_1_t'), text: t('home.gets_1_d') },
    { n: '03', title: t('home.gets_2_t'), text: t('home.gets_2_d') },
  ];

  const ld = [
    organizationSchema(contact),
    websiteSchema(),
    faqSchema(faqs),
    videoSchema(videos[0]),
  ].filter(Boolean);

  return (
    <>
      {ld.map((item, i) => (
        <JsonLd key={i} data={item} />
      ))}

      {/* 1. Birinchi ekran */}
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <Reveal as="p" className="eyebrow">
              {content.hero.eyebrow}
            </Reveal>
            <Reveal as="h1" delay={60}>
              {content.hero.titleLine1}{' '}
              <em>{content.hero.titleAccent}</em>
            </Reveal>
            <Reveal as="p" className="hero-lead" delay={130}>
              {content.hero.lead}
            </Reveal>
            <Reveal className="hero-actions" delay={190}>
              <Link href="/ariza" className="btn btn-primary btn-lg">
                {content.hero.primaryCta} <ArrowIcon />
              </Link>
              <Link href="#video" className="btn btn-outline btn-lg">
                <span className="btn-play-dot">
                  <PlayIcon size={12} />
                </span>
                {content.hero.secondaryCta}
              </Link>
            </Reveal>
            <Reveal as="ul" className="hero-points" delay={250}>
              {[content.hero.micro1, content.hero.micro2, content.hero.micro3].filter(Boolean).map((item) => (
                <li key={item}>
                  <CheckIcon size={15} strokeWidth={2.4} />
                  <span>{item}</span>
                </li>
              ))}
            </Reveal>
          </div>

          <Reveal className="hero-visual" delay={140}>
            <HeroShowcase labels={heroLabels} />
          </Reveal>
        </div>
      </section>

      {/* 2. Demo video */}
      {videos.length > 0 && (
        <section id="video" className="section section-dark video-section">
          <div className="wrap">
            <div className="video-head">
              <Reveal>
                <p className="eyebrow eyebrow--light">{content.video.eyebrow}</p>
                <h2>{content.video.title}</h2>
              </Reveal>
              <Reveal as="p" className="video-lead" delay={100}>
                {content.video.lead}
              </Reveal>
            </div>
            <Reveal delay={140}>
              <DemoPlayer
                videos={videos}
                labels={{
                  watch: t('common.watch_video'),
                  tabs: t('demo.tabs'),
                  unsupported: t('demo.unsupported'),
                  download: t('demo.download'),
                }}
              />
            </Reveal>
          </div>
        </section>
      )}

      {/* 3. Qanday ishlaydi */}
      <section id="qanday-ishlaydi" className="section steps-section">
        <div className="wrap steps-layout">
          <div className="steps-intro">
            <Reveal as="p" className="eyebrow">
              {content.steps.eyebrow}
            </Reveal>
            <Reveal as="h2" delay={60}>
              {content.steps.title}
            </Reveal>
            <Reveal as="p" className="lead" delay={110}>
              {content.steps.lead}
            </Reveal>
            <Reveal className="steps-intro-cta" delay={160}>
              <Link href="/ariza" className="text-link">
                {t('home.steps_cta')} <ArrowIcon size={17} />
              </Link>
            </Reveal>
          </div>

          <ol className="steps-list">
            {steps.map((step, i) => (
              <Reveal as="li" key={step.id} className="step-row" delay={i * 60}>
                <div className="step-copy">
                  <span className="step-num">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </div>
                <div className="step-visual">
                  <StepVisual type={step.visual} />
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Ikki format + narx */}
      <section id="formatlar" className="section formats-section">
        <div className="wrap">
          <div className="section-head split">
            <Reveal>
              <p className="eyebrow">{content.formats.eyebrow}</p>
              <h2>{content.formats.title}</h2>
            </Reveal>
            <Reveal as="p" className="lead" delay={100}>
              {content.formats.lead}
            </Reveal>
          </div>

          <div className="format-grid">
            <Reveal as="article" className="format-card format-card--light">
              <div className="format-top">
                <span className="format-tag">{content.formats.dtmTag}</span>
                <span className="format-index">01</span>
              </div>
              <h3>{content.formats.dtmTitle}</h3>
              <p className="format-text">{content.formats.dtmText}</p>
              <ul className="tick-list">
                {content.formats.dtmPoints.filter(Boolean).map((point) => (
                  <li key={point}>
                    <span className="tick-list-icon">
                      <CheckIcon size={14} strokeWidth={2.4} />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
              <div className="format-foot">
                <Link href="/dtm-mock-test" className="btn btn-outline">
                  {content.formats.dtmCta} <ArrowIcon size={17} />
                </Link>
              </div>
            </Reveal>

            <Reveal as="article" className="format-card format-card--deep" delay={100}>
              <div className="format-top">
                <span className="format-tag format-tag--warm">{content.formats.natTag}</span>
                <span className="format-index">02</span>
              </div>
              <h3>{content.formats.natTitle}</h3>
              <p className="format-text">{content.formats.natText}</p>
              <ul className="tick-list tick-list--light">
                {content.formats.natPoints.filter(Boolean).map((point) => (
                  <li key={point}>
                    <span className="tick-list-icon">
                      <CheckIcon size={14} strokeWidth={2.4} />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
              <div className="format-foot">
                <Link href="/milliy-sertifikat-mock-test" className="btn btn-light">
                  {content.formats.natCta} <ArrowIcon size={17} />
                </Link>
              </div>
            </Reveal>
          </div>

          <Reveal className="pricing-strip">
            <span className="pricing-label">{content.pricing?.eyebrow || t('home.pricing_label')}</span>
            <div className="pricing-main">
              <p>{priceText}</p>
              {pricing.note && <span>{pricing.note}</span>}
            </div>
            <Link href="/ariza" className="text-link">
              {t('home.pricing_cta')} <ArrowIcon size={16} />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* 5. Har o'quvchiga o'z kitobi */}
      <section className="section book-section">
        <div className="wrap book-layout">
          <div className="book-copy">
            <Reveal as="p" className="eyebrow">
              {content.book.eyebrow}
            </Reveal>
            <Reveal as="h2" delay={60}>
              {content.book.title}
            </Reveal>
            <Reveal as="p" className="lead" delay={110}>
              {content.book.lead}
            </Reveal>
            <Reveal className="book-note" delay={160}>
              <p>{content.book.hint}</p>
              <span>{content.book.note}</span>
            </Reveal>
            <Reveal delay={200}>
              <Link href="/milliy-sertifikat-mock-test" className="text-link">
                {t('home.book_more')} <ArrowIcon size={17} />
              </Link>
            </Reveal>
          </div>
          <Reveal className="book-visual" delay={120}>
            <BookletDemo />
          </Reveal>
        </div>
      </section>

      {/* 6. Maktab nima oladi */}
      <section className="section gets-section">
        <div className="wrap gets-layout">
          <div className="gets-copy">
            <Reveal as="p" className="eyebrow">
              {content.gets.eyebrow}
            </Reveal>
            <Reveal as="h2" delay={60}>
              {content.gets.title}
            </Reveal>
            <Reveal as="p" className="lead" delay={110}>
              {content.gets.lead}
            </Reveal>
            <ul className="gets-list">
              {gets.map((item, i) => (
                <Reveal as="li" key={item.n} delay={150 + i * 60}>
                  <span className="gets-num">{item.n}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
          <Reveal className="gets-visual" delay={140}>
            <SchoolReport />
          </Reveal>
        </div>
      </section>

      {/* 7. Maktabdan nima kerak */}
      <section className="section need-section">
        <div className="wrap">
          <Reveal className="need-panel">
            <div className="need-intro">
              <p className="eyebrow eyebrow--light">{content.need.eyebrow}</p>
              <h2>{content.need.title}</h2>
              <p>{content.need.text}</p>
              <span className="need-note">{content.need.note}</span>
            </div>
            <div className="need-list">
              <div className="need-item">
                <span className="need-item-num">01</span>
                <div>
                  <h3>{content.need.point1}</h3>
                  <p>{content.need.point1Text}</p>
                </div>
              </div>
              <div className="need-item">
                <span className="need-item-num">02</span>
                <div>
                  <h3>{content.need.point2}</h3>
                  <p>{content.need.point2Text}</p>
                </div>
              </div>
              <div className="need-rest">
                <span>{t('home.need_rest')}</span>
                <ul>
                  <li>{t('home.need_rest_0')}</li>
                  <li>{t('home.need_rest_1')}</li>
                  <li>{t('home.need_rest_2')}</li>
                  <li>{t('home.need_rest_3')}</li>
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 8. Turnir */}
      <section className="section tournament-section">
        <div className="wrap">
          <Reveal className="tournament-panel">
            <div className="tournament-copy">
              <p className="eyebrow">{content.tournament.eyebrow}</p>
              <h2>{content.tournament.title}</h2>
              <p className="tournament-lead">{content.tournament.lead}</p>
              <ul className="tournament-meta">
                <li>
                  <span>{t('home.tour_status')}</span>
                  <strong>{tourStatus}</strong>
                </li>
                <li>
                  <span>{t('home.tour_date')}</span>
                  <strong>{tournament.date ? formatDate(tournament.date, locale) : t('home.tour_soon')}</strong>
                </li>
                <li>
                  <span>{t('home.tour_place')}</span>
                  <strong>{tournament.location || t('dtm.aside_1')}</strong>
                </li>
              </ul>
              <div className="tournament-actions">
                <Link href="/turnir" className="btn btn-primary">
                  {t('home.tour_about')} <ArrowIcon size={17} />
                </Link>
                <Link href={joinHref} className="btn btn-outline">
                  {t('home.tour_join')}
                </Link>
              </div>
            </div>
            <div className="tournament-poster" aria-hidden="true">
              <span className="tournament-poster-label">{t('home.tour_poster_label')}</span>
              <span className="tournament-word">{t('home.tour_word_chem')}</span>
              <span className="tournament-word tournament-word--outline">{t('home.tour_word_bio')}</span>
              <span className="tournament-poster-foot">{t('home.tour_poster_foot')}</span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 9. Loyiha haqida va egasi */}
      <section id="loyiha" className="section about-section">
        <div className="wrap about-layout">
          <Reveal className="about-art">
            <div className="about-art-top">
              <span className="about-art-label">ExaMock</span>
              <span className="about-art-place">Qashqadaryo · Qarshi</span>
            </div>
            <div className="about-art-mark">
              <LogoMark size={300} title="" />
            </div>
            <p className="about-art-quote">&ldquo;{content.about.quote}&rdquo;</p>
          </Reveal>

          <div className="about-copy">
            <Reveal as="p" className="eyebrow">
              {content.about.eyebrow}
            </Reveal>
            <Reveal as="h2" delay={60}>
              {content.about.title}
            </Reveal>
            <Reveal as="p" className="lead" delay={110}>
              {content.about.text1}
            </Reveal>
            <Reveal as="p" delay={150}>
              {content.about.text2}
            </Reveal>

            <Reveal className="about-owner" delay={190}>
              <span className="about-owner-mark" aria-hidden="true">
                MJ
              </span>
              <div>
                <span className="about-owner-role">{content.about.ownerLabel || t('home.apply_owner')}</span>
                <strong>{contact.ownerName}</strong>
              </div>
            </Reveal>

            <Reveal className="about-disclaimer" delay={220}>
              <p>{t('milliy.fact_note')}</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Mijozlar fikri va o'tkazilgan testlar: faqat haqiqiy yozuvlar bo'lsa */}
      {hasTrust && (
        <section className="section trust-section">
          <div className="wrap">
            <div className="section-head split">
              <Reveal>
                <p className="eyebrow">{t('home.trust_eyebrow')}</p>
                <h2>{t('home.trust_title')}</h2>
              </Reveal>
            </div>
            {results.length > 0 && (
              <div className="trust-block">
                <h3 className="trust-subtitle">{t('home.trust_results')}</h3>
                <ul className="trust-results">
                  {results.map((r) => (
                    <Reveal as="li" key={r.id} className="trust-result">
                      <div className="trust-result-date">
                        {r.held_on ? formatDate(r.held_on, locale) : t('home.trust_nodate')}
                      </div>
                      <div>
                        <h4>{r.title}</h4>
                        <p>
                          {[r.school, r.students ? `${r.students} ${t('home.trust_students')}` : '', r.note].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                    </Reveal>
                  ))}
                </ul>
              </div>
            )}
            {reviews.length > 0 && (
              <div className="trust-block">
                <h3 className="trust-subtitle">{t('home.trust_reviews')}</h3>
                <div className="trust-reviews">
                  {reviews.map((r, i) => (
                    <Reveal as="figure" key={r.id} className="trust-review" delay={i * 60}>
                      <blockquote>&ldquo;{r.text}&rdquo;</blockquote>
                      <figcaption>
                        <strong>{r.author}</strong>
                        <span>{[r.role, r.school].filter(Boolean).join(' · ')}</span>
                      </figcaption>
                    </Reveal>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 10. Ko'p so'raladigan savollar */}
      <section id="savollar" className="section faq-section">
        <div className="wrap faq-layout">
          <div className="faq-intro">
            <Reveal as="p" className="eyebrow">
              {content.faq.eyebrow}
            </Reveal>
            <Reveal as="h2" delay={60}>
              {content.faq.title}
            </Reveal>
            <Reveal as="p" className="lead" delay={110}>
              {content.faq.lead}
            </Reveal>
            <Reveal className="faq-contact" delay={150}>
              <a href={telHref(contact.phone)} className="faq-contact-row">
                <span className="faq-contact-icon">
                  <PhoneIcon size={18} />
                </span>
                <span>
                  <small>{t('home.faq_call')}</small>
                  <strong>{formatPhoneUz(contact.phone) || contact.phone}</strong>
                </span>
              </a>
              <a href={`mailto:${contact.email}`} className="faq-contact-row">
                <span className="faq-contact-icon">
                  <MailIcon size={18} />
                </span>
                <span>
                  <small>Email</small>
                  <strong>{contact.email}</strong>
                </span>
              </a>
            </Reveal>
          </div>

          <Reveal className="faq-list" delay={100}>
            {faqs.map((faq, i) => (
              <details key={faq.id} className="faq-item" open={i === 0}>
                <summary>
                  <span className="faq-qnum">{String(i + 1).padStart(2, '0')}</span>
                  <span className="faq-question">{faq.question}</span>
                  <span className="faq-toggle" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </span>
                </summary>
                <div className="faq-answer">
                  <p>{faq.answer}</p>
                </div>
              </details>
            ))}
          </Reveal>
        </div>
      </section>

      {/* 11. Ariza va aloqa */}
      <section id="ariza" className="section apply-section">
        <div className="wrap">
          <div className="apply-head">
            <Reveal as="p" className="eyebrow">
              {content.contact.eyebrow}
            </Reveal>
            <Reveal as="h2" delay={60}>
              {content.contact.title}
            </Reveal>
            <Reveal as="p" className="lead" delay={110}>
              {content.contact.lead}
            </Reveal>
          </div>

          <div className="apply-grid">
            <Reveal as="aside" className="apply-aside" delay={80}>
              <div className="apply-aside-top">
                <p className="eyebrow eyebrow--light">{t('home.direct')}</p>
                <a href={telHref(contact.phone)} className="apply-phone">
                  {formatPhoneUz(contact.phone) || contact.phone}
                </a>
                <a href={`mailto:${contact.email}`} className="apply-email">
                  {contact.email}
                </a>
              </div>
              <ul className="apply-aside-list">
                <li>
                  <PinIcon size={19} />
                  <span>{contact.address || contact.region}</span>
                </li>
                <li>
                  <PhoneIcon size={19} />
                  <span>{t('home.call_answer')}</span>
                </li>
              </ul>
              <div className="apply-aside-owner">
                <span>{content.about.ownerLabel || t('home.apply_owner')}</span>
                <strong>{contact.ownerName}</strong>
              </div>
            </Reveal>

            <Reveal className="apply-form-card" delay={140}>
              <Suspense fallback={<div className="form-loading">{t('common.loading_form')}</div>}>
                <ApplicationForm phone={contact.phone} email={contact.email} heading={t('form.heading')} labels={formUi(t)} />
              </Suspense>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
