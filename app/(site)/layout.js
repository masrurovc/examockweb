import SiteHeader from '../../components/SiteHeader';
import SiteFooter from '../../components/SiteFooter';
import MobileBar from '../../components/MobileBar';
import ThemeRestore from '../../components/ThemeRestore';
import { getContact, getT, hasPublishedNews, getCustomPages } from '../../lib/db';
import { getLocale } from '../../lib/locale';
import { localeMeta } from '../../lib/i18n';

export const dynamic = 'force-dynamic';

export default async function SiteLayout({ children }) {
  const locale = await getLocale();
  const contact = getContact();
  const t = getT(locale);
  const hasNews = hasPublishedNews();
  const customPages = getCustomPages({ onlyPublished: true, navOnly: true });

  const links = [
    { href: '/', label: t('common.home') },
    { href: '/dtm-mock-test', label: t('nav.dtm') },
    { href: '/milliy-sertifikat-mock-test', label: t('nav.milliy') },
    { href: '/turnir', label: t('nav.turnir') },
    ...(hasNews ? [{ href: '/yangiliklar', label: t('nav.news') }] : []),
    ...customPages.map((p) => ({
      href: `/${p.slug}`,
      label: (p.titles?.[locale] || p.titles?.uz || p.slug || '').trim() || p.slug,
    })),
    { href: '/aloqa', label: t('nav.contact') },
  ];

  const headerUi = {
    brandHome: t('common.brand_home'),
    menu: t('nav.menu'),
    mobileMenu: t('nav.mobile_menu'),
    open: t('nav.open'),
    close: t('nav.close'),
    langLabel: t('nav.lang_switch'),
    apply: t('common.apply'),
    callTo: t('common.call_us'),
    theme: { toLight: t('nav.theme_to_light'), toDark: t('nav.theme_to_dark') },
  };

  const footerUi = {
    brandHome: t('common.brand_home'),
    tagline: t('footer.tagline'),
    motto: t('footer.motto'),
    pages: t('footer.pages'),
    infoTitle: t('footer.info'),
    contact: t('footer.contact'),
    phone: t('footer.phone'),
    address: t('footer.address'),
    apply: t('footer.apply'),
    video: t('footer.video'),
    how: t('footer.how'),
    privacy: t('footer.privacy'),
    legal: t('footer.legal'),
    rights: t('footer.rights'),
  };

  return (
    <div className="site-shell">
      <a href="#main" className="skip-link">
        {t('nav.skip')}
      </a>
      <div className="ambient" aria-hidden="true">
        <span className="ambient-orb ambient-orb--1" />
        <span className="ambient-orb ambient-orb--2" />
        <span className="ambient-orb ambient-orb--3" />
        <span className="ambient-orb ambient-orb--4" />
      </div>
      <SiteHeader phone={contact.phone} links={links} locale={locale} ui={headerUi} />
      <main id="main">{children}</main>
      <SiteFooter contact={contact} links={links} locale={locale} ui={footerUi} />
      <MobileBar phone={contact.phone} labels={{ quick: t('mobile.quick'), call: t('common.call'), apply: t('common.apply') }} />
      <ThemeRestore />
      <span className="sr-only" data-locale={localeMeta(locale).htmlLang} />
    </div>
  );
}
