import { SITE_URL, BRAND_NAME, DISCLAIMER, BOT_NAME } from './defaults';
import { absoluteUrl } from './seo';

export function organizationSchema(contact) {
  const sameAs = [contact.telegram, contact.instagram].filter((u) => /^https?:\/\//i.test(String(u || '').trim()));
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: BRAND_NAME,
    url: SITE_URL,
    logo: absoluteUrl('/brand/icon-512.png'),
    description: 'ExaMock — maktabga borib mock imtihon o\'tkazadigan, javoblarni tekshiradigan va natijani taqdim etadigan mustaqil xizmat.',
    email: contact.email,
    telephone: contact.phone,
    founder: {
      '@type': 'Person',
      name: contact.ownerName,
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Qarshi',
      addressRegion: 'Qashqadaryo',
      addressCountry: 'UZ',
    },
    areaServed: {
      '@type': 'AdministrativeArea',
      name: 'Qashqadaryo viloyati',
    },
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: BRAND_NAME,
    url: SITE_URL,
    inLanguage: 'uz-Latn',
  };
}

export function faqSchema(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: (faqs || []).map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  };
}

export function videoSchema(video, fallbackPoster = '/og-image.jpg') {
  if (!video) return null;
  const isYt = video.source_type === 'youtube' && video.youtube_id;
  const thumbnail = absoluteUrl(video.poster_url || fallbackPoster);
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: video.title,
    description: video.description || 'ExaMock demo videosi',
    thumbnailUrl: [thumbnail],
    uploadDate: video.created_at || new Date().toISOString(),
    ...(isYt
      ? { embedUrl: `https://www.youtube-nocookie.com/embed/${video.youtube_id}` }
      : video.file_url
        ? { contentUrl: absoluteUrl(video.file_url) }
        : {}),
    publisher: {
      '@type': 'Organization',
      name: BRAND_NAME,
      logo: { '@type': 'ImageObject', url: absoluteUrl('/brand/icon-512.png') },
    },
  };
}

export function serviceSchema({ name, description, url, contact }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    description,
    url: absoluteUrl(url),
    serviceType: 'Maktabda mock imtihon o\'tkazish',
    provider: {
      '@type': 'Organization',
      name: BRAND_NAME,
      url: SITE_URL,
      telephone: contact.phone,
      email: contact.email,
    },
    areaServed: { '@type': 'AdministrativeArea', name: 'Qashqadaryo viloyati' },
    availableChannel: {
      '@type': 'ServiceChannel',
      servicePhone: contact.phone,
      serviceUrl: absoluteUrl('/#ariza'),
    },
  };
}

export function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function eventSchema(tournament) {
  if (!tournament?.date) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: tournament.title,
    description: tournament.description?.split('\n')[0] || '',
    startDate: tournament.date,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    location: {
      '@type': 'Place',
      name: tournament.location || 'Qashqadaryo viloyati, Qarshi shahri',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Qarshi',
        addressRegion: 'Qashqadaryo',
        addressCountry: 'UZ',
      },
    },
    organizer: {
      '@type': 'Organization',
      name: BRAND_NAME,
      url: SITE_URL,
    },
  };
}

export { DISCLAIMER, BOT_NAME };
