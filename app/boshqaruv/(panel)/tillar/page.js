import I18nEditor from '../../../../components/admin/I18nEditor';
import { getUiOverrides } from '../../../../lib/db';
import { TEXT, LOCALES, textKeysByGroup } from '../../../../lib/i18n';

export const dynamic = 'force-dynamic';

export default function AdminLanguagesPage() {
  const groups = textKeysByGroup().map((g) => ({
    ...g,
    keys: g.keys.map((key) => ({ key, values: TEXT[key] })),
  }));
  return (
    <>
      <div className="admin-head">
        <div>
          <p className="admin-kicker">Tillar</p>
          <h1>Sahifa matnlari — 3 til</h1>
          <p>
            Ichki sahifalar (DTM, Milliy sertifikat, Turnir, Aloqa, Yangiliklar, Maxfiylik va boshqalar) hamda tugma va
            yorliqlarning barcha yozuvlari. Har bir tilni alohida tanlab tahrirlaysiz. Bo&apos;sh qoldirilgan maydon
            standart tarjimani ishlatadi.
          </p>
        </div>
      </div>
      <I18nEditor groups={groups} locales={LOCALES} initialOverrides={getUiOverrides()} />
    </>
  );
}
