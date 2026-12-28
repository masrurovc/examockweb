'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import LogoMark from './LogoMark';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeToggle from './ThemeToggle';
import { PhoneIcon } from './PhoneIcon';
import { telHref } from '../lib/utils';

function isActive(pathname, href) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function SiteHeader({ phone, links, locale, ui }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle('no-scroll', open);
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('no-scroll');
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <header className="site-header island-header">
      <div className="island-wrap">
        <div className="nav-island">
          <Link href="/" className="brand island-brand" aria-label={ui.brandHome} onClick={() => setOpen(false)}>
            <LogoMark size={38} />
            <span className="brand-word">ExaMock</span>
          </Link>

          <nav className="desktop-nav island-nav" aria-label={ui.menu}>
            {links.map((link) => (
              <Link key={link.href} href={link.href} aria-current={isActive(pathname, link.href) ? 'page' : undefined}>
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="island-actions">
            <LanguageSwitcher locale={locale} label={ui.langLabel} className="island-lang" />
            <ThemeToggle labels={ui.theme} className="island-theme" />
            <Link href="/ariza" className="btn btn-primary btn-sm island-cta" onClick={() => setOpen(false)}>
              {ui.apply}
            </Link>
            <button
              type="button"
              className="menu-toggle island-menu-toggle"
              aria-label={open ? ui.close : ui.open}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              ) : (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {open && (
          <div className="mobile-menu glass-sheet" id="mobile-menu">
            <nav className="mobile-nav" aria-label={ui.mobileMenu}>
              {links.map((link, idx) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive(pathname, link.href) ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                >
                  <span>{link.label}</span>
                  <span className="mobile-nav-num">{String(idx + 1).padStart(2, '0')}</span>
                </Link>
              ))}
            </nav>

            <div className="mobile-menu-tools">
              <LanguageSwitcher locale={locale} label={ui.langLabel} className="island-lang island-lang--sheet" />
              <ThemeToggle labels={ui.theme} />
            </div>

            <div className="mobile-menu-contact">
              <span>{ui.callTo}</span>
              <a href={telHref(phone)}>
                <PhoneIcon size={17} /> {phone}
              </a>
            </div>

            <div className="mobile-menu-foot">
              <Link href="/ariza" className="btn btn-primary btn-block btn-lg" onClick={() => setOpen(false)}>
                {ui.apply}
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
