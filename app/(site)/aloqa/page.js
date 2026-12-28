import Link from 'next/link';
import { Suspense } from 'react';
import ApplicationForm from '../../../components/ApplicationForm';
import JsonLd from '../../../components/JsonLd';
import Reveal from '../../../components/Reveal';
import { CheckIcon, MailIcon, PhoneIcon, PinIcon, TelegramIcon, InstagramIcon } from '../../../components/PhoneIcon';
import { getContact, getT } from '../../../lib/db';
import { getLocale } from '../../../lib/locale';
import { formUi } from '../../../lib/i18n';
import { seoMetadata } from '../../../lib/seo';
import { breadcrumbSchema, organizationSchema } from '../../../lib/schema';
import { telHref, formatPhoneUz } from '../../../lib/utils';

export async function generateMetadata() {
  return seoMetadata('aloqa', '/aloqa');
}

function safeUrl(url) {
  const s = String(url || '').trim();
  return /^https?:\/\//i.test(s) ? s : '';
}

export default async function ContactPage() {
  const locale = await getLocale();
  const t = getT(locale);
  const contact = getContact();
  const telegram = safeUrl(contact.telegram);
  const instagram = safeUrl(contact.instagram);
  const person = contact.contactPerson || contact.ownerName || '';
  const ld = [
    organizationSchema(contact),
    breadcrumbSchema([
      { name: t('common.home'), path: '/' },
      { name: t('aloqa.crumb'), path: '/aloqa' },
    ]),
  ];

  const topics = [
    { n: '01', title: t('topic.0'), text: t('aloqa.topic_0_d'), href: '/ariza' },
    { n: '02', title: t('topic.1'), text: t('aloqa.topic_1_d'), href: '/#video' },
    { n: '03', title: t('topic.2'), text: t('aloqa.topic_2_d'), href: `/ariza?mavzu=${encodeURIComponent('Turnirda qatnashish')}` },
    { n: '04', title: t('topic.3'), text: t('aloqa.topic_3_d'), href: `/ariza?mavzu=${encodeURIComponent('Homiylik')}` },
  ];

  return (
    <>
      {ld.map((x, i) => <JsonLd key={i} data={x} />)}

      <section className="page-hero">
        <div className="wrap">
          <nav className="breadcrumb" aria-label={t('common.breadcrumb')}>
            <Link href="/">{t('common.home')}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{t('aloqa.crumb')}</span>
          </nav>
          <div className="page-hero-inner" style={{ marginTop: 22 }}>
            <div>
              <p className="eyebrow">{t('aloqa.eyebrow')}</p>
              <h1>{t('aloqa.hero_title')}</h1>
              <p className="page-hero-lead">{t('aloqa.hero_lead')}</p>
            </div>
            <div className="page-hero-aside">
              <span>{t('aloqa.aside_1')}</span>
              <span>{t('common.must_independent')}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Murojaat mavzulari va qo'ng'iroqqa tayyorgarlik */}
      <section className="section landing-band contact-section contact-extra">
        <div className="wrap">
          <div className="contact-topics-head">
            <Reveal as="p" className="eyebrow">{t('aloqa.topics_eyebrow')}</Reveal>
            <Reveal as="h2" delay={60}>{t('aloqa.topics_title')}</Reveal>
          </div>

          <div className="contact-topics">
            {topics.map((item, i) => (
              <Reveal as="article" key={item.n} className="contact-topic" delay={i * 60}>
                <div className="contact-topic-top">
                  <span className="contact-topic-num">{item.n}</span>
                  <h3>{item.title}</h3>
                </div>
                <p>{item.text}</p>
                <Link href={item.href} className="contact-topic-link">
                  {t('common.learn_more')} <span aria-hidden="true">→</span>
                </Link>
              </Reveal>
            ))}
          </div>

          <Reveal className="contact-prep" delay={80}>
            <div className="contact-prep-copy">
              <p className="eyebrow eyebrow--light">{t('aloqa.prep_eyebrow')}</p>
              <h3>{t('aloqa.prep_title')}</h3>
            </div>
            <ul className="contact-prep-list">
              {[0, 1, 2, 3].map((i) => (
                <li key={i}>
                  <span className="contact-prep-check" aria-hidden="true">
                    <CheckIcon size={14} strokeWidth={2.4} />
                  </span>
                  <span>{t(`aloqa.prep_${i}`)}</span>
                </li>
              ))}
            </ul>
            <p className="contact-prep-note">{t('aloqa.prep_note')}</p>
          </Reveal>
        </div>
      </section>

      <section className="section apply-section">
        <div className="wrap">
          <div className="apply-grid">
            <aside className="apply-aside">
              <p className="eyebrow eyebrow--light">{t('home.direct')}</p>
              <a href={telHref(contact.phone)} className="apply-phone">
                {formatPhoneUz(contact.phone) || contact.phone}
              </a>
              <p className="apply-phone-name">
                <strong>{person}</strong>
                <span>{contact.ownerRole || t('home.apply_owner')}</span>
              </p>
              <a href={`mailto:${contact.email}`} className="apply-email">
                {contact.email}
              </a>
              <ul className="apply-aside-list">
                <li>
                  <PinIcon size={19} />
                  <span>{contact.address || contact.region}</span>
                </li>
                <li>
                  <PhoneIcon size={19} />
                  <span>{t('aloqa.li_call')}</span>
                </li>
                <li>
                  <MailIcon size={19} />
                  <span>{t('aloqa.li_email')}</span>
                </li>
              </ul>
              {(telegram || instagram) && (
                <div className="apply-socials">
                  {telegram && (
                    <a href={telegram} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-light btn-sm">
                      <TelegramIcon size={16} /> Telegram
                    </a>
                  )}
                  {instagram && (
                    <a href={instagram} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-light btn-sm">
                      <InstagramIcon size={16} /> Instagram
                    </a>
                  )}
                </div>
              )}
            </aside>

            <div className="apply-form-card">
              <Suspense fallback={<div className="form-loading">{t('common.loading_form')}</div>}>
                <ApplicationForm phone={contact.phone} email={contact.email} heading={t('form.heading')} labels={formUi(t)} />
              </Suspense>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
