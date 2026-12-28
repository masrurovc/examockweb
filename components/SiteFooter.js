import Link from 'next/link';
import LogoMark from './LogoMark';
import { InstagramIcon, MailIcon, PhoneIcon, TelegramIcon } from './PhoneIcon';
import { telHref } from '../lib/utils';

function safeUrl(url) {
  const s = String(url || '').trim();
  if (!/^https?:\/\//i.test(s)) return '';
  return s;
}

export default function SiteFooter({ contact, links, locale, ui }) {
  const telegram = safeUrl(contact.telegram);
  const instagram = safeUrl(contact.instagram);
  const info = [
    { href: '/ariza', label: ui.apply },
    { href: '/#video', label: ui.video },
    { href: '/#qanday-ishlaydi', label: ui.how },
    { href: '/maxfiylik-siyosati', label: ui.privacy },
  ];

  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-top">
          <div>
            <Link href="/" className="footer-brand" aria-label={ui.brandHome}>
              <span className="footer-logo-tile">
                <LogoMark size={43} title="" />
              </span>
              <span className="footer-brand-word">ExaMock</span>
            </Link>
            <div className="footer-about">
              <p>{ui.tagline}</p>
              <span className="footer-motto">{ui.motto}</span>
            </div>
          </div>

          <div className="footer-col">
            <h2>{ui.pages}</h2>
            <ul>
              {links.map((p) => (
                <li key={p.href}>
                  <Link href={p.href}>{p.label}</Link>
                </li>
              ))}
              <li>
                <Link href="/maxfiylik-siyosati">{ui.privacy}</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h2>{ui.infoTitle}</h2>
            <ul>
              {info.slice(0, 3).map((p) => (
                <li key={p.href}>
                  <Link href={p.href}>{p.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h2>{ui.contact}</h2>
            <div className="footer-contact">
              <div className="footer-contact-item">
                <span className="footer-contact-label">{ui.phone}</span>
                <a href={telHref(contact.phone)}>
                  <PhoneIcon size={15} /> {contact.phone}
                </a>
              </div>
              <div className="footer-contact-item">
                <span className="footer-contact-label">Email</span>
                <a href={`mailto:${contact.email}`}>
                  <MailIcon size={15} /> {contact.email}
                </a>
              </div>
              <div className="footer-contact-item">
                <span className="footer-contact-label">{ui.address}</span>
                <address>{contact.address || contact.region}</address>
              </div>
              {(telegram || instagram) && (
                <div className="footer-socials">
                  {telegram && (
                    <a href={telegram} target="_blank" rel="noopener noreferrer">
                      <TelegramIcon size={16} /> Telegram
                    </a>
                  )}
                  {instagram && (
                    <a href={instagram} target="_blank" rel="noopener noreferrer">
                      <InstagramIcon size={16} /> Instagram
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="footer-legal">
          <p className="footer-disclaimer">{ui.legal}</p>
          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} ExaMock. {ui.rights}
            </span>
            <span className="footer-owner">
              <strong>{contact.ownerName}</strong> · {locale === 'ru' ? 'Основатель проекта' : locale === 'en' ? 'Project founder' : contact.ownerRole || 'Loyiha asoschisi'}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
