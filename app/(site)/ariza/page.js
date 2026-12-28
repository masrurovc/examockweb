import Link from 'next/link';
import { Suspense } from 'react';
import ApplicationForm from '../../../components/ApplicationForm';
import JsonLd from '../../../components/JsonLd';
import Reveal from '../../../components/Reveal';
import { ArrowIcon, MailIcon, PhoneIcon, PinIcon } from '../../../components/PhoneIcon';
import { getContact, getT } from '../../../lib/db';
import { getLocale } from '../../../lib/locale';
import { formUi } from '../../../lib/i18n';
import { breadcrumbSchema, organizationSchema } from '../../../lib/schema';
import { seoMetadata } from '../../../lib/seo';
import { telHref, formatPhoneUz } from '../../../lib/utils';

export async function generateMetadata() {
  return seoMetadata('ariza', '/ariza');
}

export default async function ApplyPage() {
  const locale = await getLocale();
  const t = getT(locale);
  const contact = getContact();
  const person = contact.contactPerson || contact.ownerName || '';

  const ld = [
    organizationSchema(contact),
    breadcrumbSchema([
      { name: t('common.home'), path: '/' },
      { name: t('ariza.crumb'), path: '/ariza' },
    ]),
  ];

  const steps = [0, 1, 2, 3].map((i) => ({
    n: String(i + 1).padStart(2, '0'),
    title: t(`ariza.step_${i}_t`),
    text: t(`ariza.step_${i}_d`),
  }));

  return (
    <>
      {ld.map((x, i) => <JsonLd key={i} data={x} />)}

      <section className="page-hero">
        <div className="wrap">
          <nav className="breadcrumb" aria-label={t('common.breadcrumb')}>
            <Link href="/">{t('common.home')}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{t('ariza.crumb')}</span>
          </nav>
          <div className="page-hero-inner" style={{ marginTop: 22 }}>
            <div>
              <p className="eyebrow">{t('ariza.eyebrow')}</p>
              <h1>{t('ariza.hero_title')}</h1>
              <p className="page-hero-lead">{t('ariza.hero_lead')}</p>
            </div>
            <div className="page-hero-aside">
              <span>{formatPhoneUz(contact.phone) || contact.phone}</span>
              {person && <span>{person}</span>}
              <span>{t('common.must_independent')}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section apply-section">
        <div className="wrap">
          <div className="apply-grid">
            <Reveal as="aside" className="apply-aside" delay={60}>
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
                  <span>{t('home.call_answer')}</span>
                </li>
                <li>
                  <MailIcon size={19} />
                  <span>{t('aloqa.li_email')}</span>
                </li>
              </ul>
            </Reveal>

            <Reveal className="apply-form-card" delay={110}>
              <Suspense fallback={<div className="form-loading">{t('common.loading_form')}</div>}>
                <ApplicationForm phone={contact.phone} email={contact.email} heading={t('form.heading')} labels={formUi(t)} />
              </Suspense>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Ariza yuborilgandan keyingi qadamlar */}
      <section className="section landing-band ariza-next">
        <div className="wrap">
          <div className="section-head split">
            <Reveal>
              <p className="eyebrow">{t('ariza.steps_eyebrow')}</p>
              <h2>{t('ariza.steps_title')}</h2>
            </Reveal>
            <Reveal as="p" className="lead" delay={90}>
              {t('ariza.steps_lead')}
            </Reveal>
          </div>

          <ol className="ariza-steps">
            {steps.map((step, i) => (
              <Reveal as="li" key={step.n} className="ariza-step" delay={i * 60}>
                <span className="ariza-step-num">{step.n}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </Reveal>
            ))}
          </ol>

          <Reveal className="ariza-help" delay={80}>
            <div>
              <h3>{t('ariza.help_title')}</h3>
              <p>{t('ariza.help_text')}</p>
            </div>
            <div className="ariza-help-actions">
              <a href={telHref(contact.phone)} className="btn btn-primary">
                <PhoneIcon size={17} /> {t('ariza.help_call')}
              </a>
              <a href={`mailto:${contact.email}`} className="btn btn-outline">
                <MailIcon size={17} /> {contact.email}
              </a>
              <Link href="/aloqa" className="btn btn-outline">
                {t('nav.contact')} <ArrowIcon size={16} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
