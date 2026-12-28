import { getPublishedNews, getCustomPages } from '../lib/db';
import { SITE_URL } from '../lib/defaults';

export const dynamic = 'force-dynamic';

export default function sitemap() {
  const now = new Date();
  const news = getPublishedNews('uz', 500);
  const customPages = getCustomPages({ onlyPublished: true });
  const routes = [
    { path: '/', priority: 1.0, changeFrequency: 'weekly' },
    { path: '/dtm-mock-test', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/milliy-sertifikat-mock-test', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/turnir', priority: 0.8, changeFrequency: 'weekly' },
    ...(news.length > 0 ? [{ path: '/yangiliklar', priority: 0.6, changeFrequency: 'weekly' }] : []),
    { path: '/ariza', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/aloqa', priority: 0.7, changeFrequency: 'monthly' },
    ...customPages.map((p) => ({ path: `/${p.slug}`, priority: 0.6, changeFrequency: 'monthly', lastModified: p.updated_at })),
    { path: '/maxfiylik-siyosati', priority: 0.2, changeFrequency: 'yearly' },
  ];

  return [
    ...routes.map((r) => ({
      url: `${SITE_URL}${r.path === '/' ? '' : r.path}`,
      lastModified: r.lastModified ? new Date(r.lastModified) : now,
      changeFrequency: r.changeFrequency,
      priority: r.priority,
    })),
    ...news.map((n) => ({
      url: `${SITE_URL}/yangiliklar/${n.slug}`,
      lastModified: new Date(n.updated_at || n.published_at || now),
      changeFrequency: 'monthly',
      priority: 0.6,
    })),
  ];
}
