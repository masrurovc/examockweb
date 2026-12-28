import PasswordForm from '../../../../components/admin/PasswordForm';

export const dynamic = 'force-dynamic';

export default function AdminSecurityPage() {
  return (
    <>
      <div className="admin-head">
        <div>
          <p className="admin-kicker">Xavfsizlik</p>
          <h1>Xavfsizlik</h1>
          <p>Panelga kirish va parolni boshqarish.</p>
        </div>
      </div>
      <PasswordForm />
      <div className="acard settings-card">
        <div className="acard-head">
          <div>
            <h2>Himoya choralari</h2>
            <p className="acard-sub">Panelda allaqachon yoqilgan asosiy himoyalar.</p>
          </div>
        </div>
        <ul className="security-list">
          <li>Noto&apos;g&apos;ri parol 5 marta kiritilsa, kirish 15 daqiqaga vaqtincha bloklanadi.</li>
          <li>Parollar scrypt orqali xeshlanib saqlanadi; ochiq parol bazada yozilmaydi.</li>
          <li>Sessiya cookie&apos;si HttpOnly va SameSite=Lax; HTTPS muhitida Secure bayrog&apos;i bilan yuboriladi.</li>
          <li>Panel qidiruv tizimlaridan yopilgan: X-Robots-Tag noindex, robots.txt va sitemap&apos;da yo&apos;q.</li>
          <li>Ommaviy saytda panelga hech qanday havola yoki eslatma yo&apos;q.</li>
          <li>Yuklanadigan fayllarning turi va hajmi serverda alohida tekshiriladi.</li>
        </ul>
      </div>
    </>
  );
}
