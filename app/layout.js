import { Fredoka, Nunito } from 'next/font/google';
import './globals.css';
import './glass.css';
import { SITE_URL, BRAND_NAME, DEFAULT_SEO } from '../lib/defaults';
import { getLocale } from '../lib/locale';
import { localeMeta } from '../lib/i18n';

const fredoka = Fredoka({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-fredoka',
  display: 'swap',
});

const nunito = Nunito({
  subsets: ['latin', 'latin-ext', 'cyrillic', 'cyrillic-ext'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-nunito',
  display: 'swap',
});

export const dynamic = 'force-dynamic';

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || SITE_URL),
  title: {
    default: DEFAULT_SEO.home.title,
    template: '%s | ExaMock',
  },
  description: DEFAULT_SEO.home.description,
  applicationName: BRAND_NAME,
  authors: [{ name: 'ExaMock' }],
  creator: 'ExaMock',
  publisher: 'ExaMock',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'uz_UZ',
    url: '/',
    siteName: 'ExaMock',
    title: DEFAULT_SEO.home.title,
    description: DEFAULT_SEO.home.description,
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'ExaMock — maktabda mock imtihon' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_SEO.home.title,
    description: DEFAULT_SEO.home.description,
    images: ['/og-image.jpg'],
  },
  robots: { index: true, follow: true },
  icons: { icon: '/brand/icon.png', apple: '/brand/icon-192.png' },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f2effc' },
    { media: '(prefers-color-scheme: dark)', color: '#0d0820' },
  ],
};

const themeScript = `(function(){try{if(location.pathname.indexOf('/boshqaruv')===0){document.documentElement.setAttribute('data-theme','light');return;}var t=localStorage.getItem('examock_theme');if(t!=='dark'&&t!=='light'){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','light');}})();`;

export default async function RootLayout({ children }) {
  const locale = await getLocale();
  const meta = localeMeta(locale);
  return (
    <html lang={meta.htmlLang} data-theme="light" className={`${nunito.variable} ${fredoka.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js');" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
