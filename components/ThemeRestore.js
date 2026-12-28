'use client';

import { useEffect } from 'react';

// Sayt sahifalariga qaytganda saqlangan mavzuni tiklaydi
// (boshqaruv paneli har doim kunduzgi rejimda ochiladi).
export default function ThemeRestore() {
  useEffect(() => {
    try {
      const t = localStorage.getItem('examock_theme');
      if (t === 'dark' || t === 'light') {
        document.documentElement.setAttribute('data-theme', t);
      }
    } catch {
      // localStorage mavjud bo'lmasa, mavzu o'zgarmaydi.
    }
  }, []);
  return null;
}
