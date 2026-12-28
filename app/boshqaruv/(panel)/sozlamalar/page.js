import SettingsClient from '../../../../components/admin/SettingsClient';
import { getContact, getPricing, getSeoAll, getTelegram } from '../../../../lib/db';

export const dynamic = 'force-dynamic';

export default function AdminSettingsPage() {
  const contact = getContact();
  const pricing = getPricing();
  const seo = getSeoAll();
  const telegram = getTelegram();
  const emailReady = Boolean(process.env.RESEND_API_KEY || process.env.SMTP_HOST);

  return (
    <>
      <div className="admin-head">
        <div>
          <p className="admin-kicker">Sozlamalar</p>
          <h1>Sayt sozlamalari</h1>
          <p>Aloqa ma&apos;lumotlari, narx, SEO (3 tilda), Telegram bot va email bildirishnomalari.</p>
        </div>
      </div>
      <SettingsClient
        initialContact={contact}
        initialPricing={pricing}
        initialSeo={seo}
        initialTelegram={{ tokenSet: Boolean(telegram.botToken), chatId: telegram.chatId }}
        emailReady={emailReady}
      />
    </>
  );
}
