import Link from 'next/link';
import { ArrowIcon } from '../../components/PhoneIcon';
import { getT } from '../../lib/db';
import { getLocale } from '../../lib/locale';

export default async function SiteNotFound() {
  const locale = await getLocale();
  const t = getT(locale);
  return (
    <section className="nf">
      <div className="wrap nf-inner">
        <span className="nf-code" aria-hidden="true">404</span>
        <p className="eyebrow eyebrow--plain">{t('nf.eyebrow')}</p>
        <h1>{t('nf.title')}</h1>
        <p>{t('nf.text')}</p>
        <div className="nf-actions">
          <Link href="/" className="btn btn-primary btn-lg">
            {t('common.back_home')} <ArrowIcon />
          </Link>
          <Link href="/aloqa" className="btn btn-outline btn-lg">{t('nav.contact')}</Link>
        </div>
        <div className="nf-links">
          <Link href="/dtm-mock-test">{t('nav.dtm')}</Link>
          <Link href="/milliy-sertifikat-mock-test">{t('nav.milliy')}</Link>
          <Link href="/turnir">{t('nav.turnir')}</Link>
        </div>
      </div>
    </section>
  );
}
