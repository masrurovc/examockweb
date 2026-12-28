import Link from 'next/link';
import ApplicationForm from './ApplicationForm';
import { ArrowIcon } from './PhoneIcon';
import { localizeValue, hasAnyLocalized, BLOCK_TYPES } from '../lib/pages';

function SmartLink({ href, className, children }) {
  const url = String(href || '').trim();
  if (!url) return null;
  if (url.startsWith('/') || url.startsWith('#')) {
    return (
      <Link href={url} className={className}>
        {children}
      </Link>
    );
  }
  const external = /^https?:\/\//i.test(url);
  return (
    <a href={url} className={className} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children}
    </a>
  );
}

function youtubeId(url) {
  const s = String(url || '');
  const m = s.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,20})/);
  return m ? m[1] : '';
}

function paragraphs(text) {
  return String(text || '')
    .split(/\n{2,}|\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function Block({ block, locale, t, contact, formLabels }) {
  const { type, style, data } = block;
  const L = (key) => localizeValue(data?.[key], locale);
  const align = style?.align || 'left';
  const width = style?.width || 'normal';
  const surface = style?.surface || 'none';
  const pad = style?.pad || 'md';
  const boxClass = `pg-box pg-box--${surface} pg-width-${width}`;

  if (type === 'hero') {
    const primaryLabel = L('primaryLabel');
    const primaryHref = data?.primaryHref || '';
    const secondaryLabel = L('secondaryLabel');
    const secondaryHref = data?.secondaryHref || '';
    return (
      <section className={`pg-block pg-pad-${pad} pg-align-${align} pg-hero-block`}>
        <div className={boxClass}>
          <div className="pg-hero-inner">
            {L('eyebrow') && <p className="eyebrow">{L('eyebrow')}</p>}
            <h1>
              {L('title')}{' '}
              {L('accent') && <em>{L('accent')}</em>}
            </h1>
            {L('text') && <p className="pg-lead">{L('text')}</p>}
            {(primaryLabel || secondaryLabel) && (
              <div className="pg-actions">
                {primaryLabel && (
                  <SmartLink href={primaryHref || '/ariza'} className="btn btn-primary btn-lg">
                    {primaryLabel} <ArrowIcon />
                  </SmartLink>
                )}
                {secondaryLabel && (
                  <SmartLink href={secondaryHref || '/aloqa'} className="btn btn-outline btn-lg">
                    {secondaryLabel}
                  </SmartLink>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (type === 'heading') {
    const sub = L('sub');
    return (
      <section className={`pg-block pg-pad-${pad} pg-align-${align}`}>
        <div className={boxClass}>
          {L('text') && <h2 className="pg-heading">{L('text')}</h2>}
          {sub && <p className="pg-lead">{sub}</p>}
        </div>
      </section>
    );
  }

  if (type === 'text') {
    const list = paragraphs(L('text'));
    return (
      <section className={`pg-block pg-pad-${pad} pg-align-${align}`}>
        <div className={boxClass}>
          <div className="pg-prose">
            {list.map((p, i) => (
              <p key={i} className={i === 0 && list.length > 1 ? 'lead' : undefined}>{p}</p>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (type === 'image') {
    const src = data?.src || '';
    if (!src) return null;
    return (
      <section className={`pg-block pg-pad-${pad} pg-align-${align}`}>
        <figure className={`${boxClass} pg-figure`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={L('alt')} loading="lazy" decoding="async" />
          {L('caption') && <figcaption>{L('caption')}</figcaption>}
        </figure>
      </section>
    );
  }

  if (type === 'cards') {
    const items = (data?.items || []).filter((it) => hasAnyLocalized(it.title) || hasAnyLocalized(it.text));
    if (!items.length) return null;
    return (
      <section className={`pg-block pg-pad-${pad} pg-align-${align}`}>
        <div className={boxClass}>
          <div className="pg-cards">
            {items.map((it, i) => (
              <article key={i} className="pg-card glass-card">
                <span className="pg-card-num">{String(i + 1).padStart(2, '0')}</span>
                {localizeValue(it.title, locale) && <h3>{localizeValue(it.title, locale)}</h3>}
                {localizeValue(it.text, locale) && <p>{localizeValue(it.text, locale)}</p>}
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (type === 'steps') {
    const items = (data?.items || []).filter((it) => hasAnyLocalized(it.title) || hasAnyLocalized(it.text));
    if (!items.length) return null;
    return (
      <section className={`pg-block pg-pad-${pad} pg-align-${align}`}>
        <div className={boxClass}>
          <ol className="pg-steps">
            {items.map((it, i) => (
              <li key={i} className="glass-card">
                <span className="pg-step-num">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  {localizeValue(it.title, locale) && <h3>{localizeValue(it.title, locale)}</h3>}
                  {localizeValue(it.text, locale) && <p>{localizeValue(it.text, locale)}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  if (type === 'gallery') {
    const items = (data?.items || []).filter((it) => String(it.src?.uz || it.src?.ru || it.src?.en || '').trim());
    if (!items.length) return null;
    return (
      <section className={`pg-block pg-pad-${pad} pg-align-${align}`}>
        <div className={boxClass}>
          <div className="pg-gallery">
            {items.map((it, i) => (
              <figure key={i} className="pg-gallery-item">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={String(it.src?.uz || it.src?.ru || it.src?.en || '')} alt={localizeValue(it.caption, locale)} loading="lazy" decoding="async" />
                {localizeValue(it.caption, locale) && <figcaption>{localizeValue(it.caption, locale)}</figcaption>}
              </figure>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (type === 'quote') {
    if (!L('text')) return null;
    return (
      <section className={`pg-block pg-pad-${pad} pg-align-${align}`}>
        <div className={boxClass}>
          <blockquote className="pg-quote">
            <p>&ldquo;{L('text')}&rdquo;</p>
            {L('author') && <cite>{L('author')}</cite>}
          </blockquote>
        </div>
      </section>
    );
  }

  if (type === 'faq') {
    const items = (data?.items || []).filter((it) => hasAnyLocalized(it.question) && hasAnyLocalized(it.answer));
    if (!items.length) return null;
    return (
      <section className={`pg-block pg-pad-${pad} pg-align-${align}`}>
        <div className={boxClass}>
          <div className="faq-list pg-faq-list">
            {items.map((it, i) => (
              <details key={i} className="faq-item" open={i === 0}>
                <summary>
                  <span className="faq-qnum">{String(i + 1).padStart(2, '0')}</span>
                  <span className="faq-question">{localizeValue(it.question, locale)}</span>
                  <span className="faq-toggle" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </span>
                </summary>
                <div className="faq-answer">
                  <p>{localizeValue(it.answer, locale)}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (type === 'cta') {
    if (!L('title') && !L('text')) return null;
    return (
      <section className={`pg-block pg-pad-${pad} pg-align-${align}`}>
        <div className={boxClass}>
          <div className="pg-cta glass-card">
            <div>
              {L('title') && <h2>{L('title')}</h2>}
              {L('text') && <p>{L('text')}</p>}
            </div>
            {L('buttonLabel') && (
              <SmartLink href={data?.buttonHref || '/ariza'} className="btn btn-primary btn-lg">
                {L('buttonLabel')} <ArrowIcon />
              </SmartLink>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (type === 'button') {
    if (!L('label')) return null;
    return (
      <section className={`pg-block pg-pad-${pad} pg-align-${align}`}>
        <div className={boxClass}>
          <SmartLink href={data?.href || '/ariza'} className="btn btn-primary btn-lg">
            {L('label')} <ArrowIcon />
          </SmartLink>
        </div>
      </section>
    );
  }

  if (type === 'video') {
    const src = String(data?.src?.uz || data?.src || '').trim();
    if (!src) return null;
    const yt = youtubeId(src);
    return (
      <section className={`pg-block pg-pad-${pad} pg-align-${align}`}>
        <div className={boxClass}>
          {L('title') && <h2 className="pg-heading">{L('title')}</h2>}
          <div className="pg-video">
            {yt ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${yt}?rel=0`}
                title={L('title') || 'Video'}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              // eslint-disable-next-line jsx-a11y/media-has-caption
              <video controls preload="metadata" playsInline src={src} />
            )}
          </div>
        </div>
      </section>
    );
  }

  if (type === 'form') {
    return (
      <section className={`pg-block pg-pad-${pad} pg-align-${align}`} id="ariza">
        <div className={boxClass}>
          <div className="apply-form-card pg-form-card glass-card">
            <ApplicationForm
              phone={contact.phone}
              email={contact.email}
              heading={L('title') || t('form.heading')}
              labels={{ ...formLabels, requiredNote: L('text') || formLabels.requiredNote }}
            />
          </div>
        </div>
      </section>
    );
  }

  if (type === 'spacer') {
    const size = data?.size === 'lg' ? 'lg' : data?.size === 'sm' ? 'sm' : 'md';
    return <div className={`pg-spacer pg-spacer--${size}`} aria-hidden="true" />;
  }

  return null;
}

export default function CustomPageView({ page, locale, t, contact, formLabels }) {
  const blocks = (page.blocks || []).filter((b) => !b.hidden && BLOCK_TYPES[b.type]);
  return (
    <article className="custom-page">
      {blocks.map((block) => (
        <Block key={block.id} block={block} locale={locale} t={t} contact={contact} formLabels={formLabels} />
      ))}
    </article>
  );
}
