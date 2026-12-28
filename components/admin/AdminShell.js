'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import LogoMark from '../LogoMark';
import { AdminIcon } from './AdminIcons';

const NAV = [
  { href: '/boshqaruv', label: 'Bosh sahifa', icon: 'home', exact: true },
  { href: '/boshqaruv/arizalar', label: 'Arizalar', icon: 'inbox', badge: 'apps' },
  { href: '/boshqaruv/videolar', label: 'Demo video', icon: 'video' },
  { href: '/boshqaruv/matnlar', label: 'Sayt matnlari', icon: 'text' },
  { href: '/boshqaruv/sahifalar', label: 'Sahifalar', icon: 'pages' },
  { href: '/boshqaruv/tillar', label: 'Tillar', icon: 'globe' },
  { href: '/boshqaruv/turnir', label: 'Turnir', icon: 'trophy' },
  { href: '/boshqaruv/yangiliklar', label: 'Yangiliklar', icon: 'news' },
  { href: '/boshqaruv/ishonch', label: 'Fikr va testlar', icon: 'star' },
  { href: '/boshqaruv/sozlamalar', label: 'Sozlamalar', icon: 'settings' },
  { href: '/boshqaruv/xavfsizlik', label: 'Xavfsizlik', icon: 'lock' },
];

export default function AdminShell({ user, newCount = 0, children }) {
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

  const isActive = (item) => {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const logout = async () => {
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST' });
    } catch {
      // baribir kirish sahifasiga o'tamiz
    }
    window.location.assign('/boshqaruv/kirish');
  };

  return (
    <div className={`admin-shell${open ? ' is-open' : ''}`}>
      <header className="admin-topbar">
        <button type="button" className="admin-menu-btn" onClick={() => setOpen((v) => !v)} aria-label={open ? 'Menyuni yopish' : 'Menyuni ochish'} aria-expanded={open}>
          <AdminIcon name={open ? 'close' : 'menu'} size={22} />
        </button>
        <Link href="/boshqaruv" className="admin-topbar-brand">
          <LogoMark size={30} title="" />
          <span>ExaMock boshqaruv</span>
        </Link>
        <Link href="/" target="_blank" className="admin-topbar-site" aria-label="Saytni yangi oynada ochish">
          <AdminIcon name="external" size={18} />
        </Link>
      </header>

      {open && <button type="button" className="admin-backdrop" aria-label="Menyuni yopish" onClick={() => setOpen(false)} />}

      <aside className="admin-side" aria-label="Panel menyusi">
        <Link href="/boshqaruv" className="admin-side-brand">
          <span className="admin-side-logo">
            <LogoMark size={34} title="" />
          </span>
          <span>
            <strong>ExaMock</strong>
            <small>Boshqaruv paneli</small>
          </span>
        </Link>

        <nav className="admin-nav">
          <span className="admin-nav-label">Bo&apos;limlar</span>
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} aria-current={isActive(item) ? 'page' : undefined}>
              <AdminIcon name={item.icon} size={19} />
              <span>{item.label}</span>
              {item.badge === 'apps' && newCount > 0 && <em className="admin-nav-badge">{newCount}</em>}
            </Link>
          ))}
        </nav>

        <div className="admin-side-foot">
          <div className="admin-user">
            <span className="admin-user-avatar" aria-hidden="true">A</span>
            <div>
              <strong>{user.username}</strong>
              <small>Administrator</small>
            </div>
          </div>
          <button type="button" className="admin-logout" onClick={logout}>
            <AdminIcon name="logout" size={17} /> Chiqish
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
