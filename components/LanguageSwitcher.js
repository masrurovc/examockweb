'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { LOCALES } from '../lib/i18n';

export default function LanguageSwitcher({ locale, label = 'Til', className = '' }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const choose = (code) => {
    if (code === locale) return;
    document.cookie = `examock_lang=${code}; path=/; max-age=31536000; samesite=lax`;
    const meta = LOCALES.find((l) => l.code === code);
    if (meta) document.documentElement.lang = meta.htmlLang;
    startTransition(() => {
      router.refresh();
    });
  };

  return (
    <div className={`lang-switch${pending ? ' is-pending' : ''} ${className}`.trim()} role="group" aria-label={label}>
      {LOCALES.map((l) => (
        <button
          key={l.code}
          type="button"
          onClick={() => choose(l.code)}
          aria-pressed={locale === l.code}
          title={l.label}
        >
          {l.short}
        </button>
      ))}
    </div>
  );
}
