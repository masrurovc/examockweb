import Link from 'next/link';
import Reveal from '../../../components/Reveal';
import JsonLd from '../../../components/JsonLd';
import { ArrowIcon, CheckIcon, PhoneIcon, PinIcon } from '../../../components/PhoneIcon';
import { getContact, getFaqPage, getTournament, getT } from '../../../lib/db';
import { getLocale } from '../../../lib/locale';
import { seoMetadata } from '../../../lib/seo';
import { breadcrumbSchema, eventSchema, faqSchema } from '../../../lib/schema';
import { formatDate, telHref } from '../../../lib/utils';

export async function generateMetadata() {
  return seoMetadata('turnir', '/turnir');
}

export default async function TurnirPage() {
  const locale = await getLocale();
  const t = getT(locale);
  const tr = getTournament(locale);
  const contact = getContact();
  const faqs = getFaqPage('turnir', locale);
  const applyHref = `/ariza?mavzu=${encodeURIComponent('Turnirda qatnashish')}`;
  const sponsorHref = `/ariza?mavzu=${encodeURIComponent('Homiylik')}`;
  const dateText = tr.date ? formatDate(tr.date, locale) : t('turnir.soon');
  const deadlineText = tr.deadline ? formatDate(tr.deadline, locale) : t('turnir.deadline_soon');
  const paragraphs = String(tr.description || '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const statusLabel = (value) => {
    const map = {
      'Rejalashtirilmoqda': t('turnir.planned'),
      "Ro'yxat ochiq": t('turnir.open'),
      'Yakunlangan': t('turnir.finished'),
    };
    return map[value] || value || t('turnir.planned');
  };
  const isOpen = tr.status === "Ro'yxat ochiq";

  const ld = [
    eventSchema({ ...tr, title: tr.title, description: tr.description }),
    faqSchema(faqs?.items || []),
    breadcrumbSchema([
      { name: t('common.home'), path: '/' },
      { name: t('turnir.crumb'), path: '/turnir' },
    ]),
  ].filter(Boolean);

  return (
    <>
      {ld.map((x, i) => (
        <JsonLd key={i} data={x} />
      ))}

      <section className="tournament-hero">
        <div className="wrap">
          <nav className="breadcrumb tournament-breadcrumb" aria-label={t('common.breadcrumb')}>
            <Link href="/">{t('common.home')}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{t('turnir.crumb')}</span>
          </nav>
          <div className="tournament-hero-grid">
            <div>
              <p className="eyebrow eyebrow--light">{t('turnir.eyebrow')}</p>
              <h1>{tr.title}</h1>
              {tr.subtitle && <p className="tournament-hero-lead">{tr.subtitle}</p>}
              <div className="tournament-hero-actions">
                <Link href={applyHref} className="btn btn-light btn-lg">
                  {t('turnir.join')} <ArrowIcon />
                </Link>
                <Link href={sponsorHref} className="btn btn-ghost-light btn-lg">{t('turnir.sponsor')}</Link>
              </div>
            </div>
            <div className="tournament-hero-poster" aria-hidden="true">
              <span className="tournament-poster-label">{t('turnir.poster_label')}</span>
              <span className="tournament-word">{t('home.tour_word_chem')}</span>
              <span className="tournament-word tournament-word--outline">{t('home.tour_word_bio')}</span>
              <span className="tournament-poster-foot">{t('turnir.poster_foot')}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap tournament-page-grid">
          <Reveal className="tournament-about">
            <p className="eyebrow">{t('turnir.about_eyebrow')}</p>
            <h2>{t('turnir.about_title')}</h2>
            {paragraphs.length > 0 ? (
              paragraphs.map((p, i) => (
                <p key={i} className={i === 0 ? 'lead' : undefined}>{p}</p>
              ))
            ) : (
              <p className="lead">{t('turnir.about_empty')}</p>
            )}
            <ul className="landing-checks">
              <li><CheckIcon size={17} strokeWidth={2.4} /> <span>{t('turnir.check_0')}</span></li>
              <li><CheckIcon size={17} strokeWidth={2.4} /> <span>{t('turnir.check_1')}</span></li>
              <li><CheckIcon size={17} strokeWidth={2.4} /> <span>{t('turnir.check_2')}</span></li>
              <li><CheckIcon size={17} strokeWidth={2.4} /> <span>{t('turnir.check_3')}</span></li>
            </ul>
          </Reveal>

          <Reveal as="aside" className="tournament-info" delay={100}>
            <div className="tournament-info-head">
              <span className={`tstatus${isOpen ? ' tstatus--open' : ''}`}>{statusLabel(tr.status)}</span>
              <span className="tournament-info-label">{t('turnir.info_label')}</span>
            </div>
            <dl className="tournament-info-list">
              <div>
                <dt>{t('turnir.date')}</dt>
                <dd>{dateText}</dd>
              </div>
              <div>
                <dt>{t('turnir.deadline')}</dt>
                <dd>{deadlineText}</dd>
              </div>
              <div>
                <dt>{t('turnir.place')}</dt>
                <dd><PinIcon size={16} /> {tr.location || t('dtm.aside_1')}</dd>
              </div>
              <div>
                <dt>{t('turnir.status')}</dt>
                <dd>{statusLabel(tr.status)}</dd>
              </div>
            </dl>
            <div className="tournament-info-actions">
              <Link href={applyHref} className="btn btn-primary btn-block">{t('common.apply')}</Link>
              <a href={telHref(contact.phone)} className="btn btn-outline btn-block"><PhoneIcon size={17} /> {t('common.call_now')}</a>
            </div>
          </Reveal>
        </div>
      </section>

      {tr.sponsors.length > 0 && (
        <section className="section landing-band sponsor-section">
          <div className="wrap">
            <Reveal className="section-head split">
              <div>
                <p className="eyebrow">{t('turnir.sponsors_eyebrow')}</p>
                <h2>{t('turnir.sponsors_title')}</h2>
              </div>
              <p className="lead">{t('turnir.sponsors_lead')}</p>
            </Reveal>
            <div className="sponsor-grid">
              {tr.sponsors.map((s, i) => (
                <Reveal key={`${s.name}-${i}`} className="sponsor-card" delay={i * 60}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.logo} alt={s.name} loading="lazy" decoding="async" />
                  <span>{s.name}</span>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="wrap">
          <Reveal className="sponsor-invite">
            <div>
              <p className="eyebrow">{t('turnir.invite_eyebrow')}</p>
              <h2>{t('turnir.invite_title')}</h2>
              <p>{tr.sponsorNote || t('turnir.invite_note')}</p>
            </div>
            <div className="sponsor-invite-actions">
              <Link href={sponsorHref} className="btn btn-primary">{t('turnir.sponsor_write')} <ArrowIcon size={17} /></Link>
              <a href={telHref(contact.phone)} className="btn btn-outline"><PhoneIcon size={17} /> {contact.phone}</a>
            </div>
          </Reveal>
        </div>
      </section>

      {faqs && (
        <section className="section landing-band">
          <div className="wrap-narrow">
            <Reveal className="landing-faq-head">
              <p className="eyebrow">{t('turnir.faq_eyebrow')}</p>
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
    </>
  );
}
