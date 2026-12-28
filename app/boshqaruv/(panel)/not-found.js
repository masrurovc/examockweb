import Link from 'next/link';

export default function AdminNotFound() {
  return (
    <div className="acard aempty">
      <strong>Yozuv topilmadi</strong>
      <p>So&apos;ralgan maqola yoki bo&apos;lim mavjud emas. U o&apos;chirilgan bo&apos;lishi mumkin.</p>
      <Link href="/boshqaruv" className="btn btn-primary btn-sm" style={{ marginTop: 14 }}>Panelga qaytish</Link>
    </div>
  );
}
