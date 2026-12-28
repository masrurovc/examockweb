'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminIcon } from './AdminIcons';

export default function DeleteNewsButton({ id, title }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    if (busy) return;
    if (!window.confirm(`"${title}" o'chirilsinmi? Bu amalni qaytarib bo'lmaydi.`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/news/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('O\'chirilmadi');
      router.refresh();
    } catch {
      window.alert('Yangilikni o\'chirib bo\'lmadi. Qayta urinib ko\'ring.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <button type="button" className="abtn-icon abtn-icon--danger" onClick={remove} disabled={busy} aria-label="Yangilikni o'chirish" title="O'chirish">
      <AdminIcon name="trash" size={16} />
    </button>
  );
}
