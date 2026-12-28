import Link from 'next/link';
import TournamentAdmin from '../../../../components/admin/TournamentAdmin';
import { getTournament, getTournamentI18nAll } from '../../../../lib/db';
import { AdminIcon } from '../../../../components/admin/AdminIcons';

export const dynamic = 'force-dynamic';

export default function AdminTournamentPage() {
  const tournament = getTournament();
  const initial = { ...tournament, i18n: getTournamentI18nAll() };
  return (
    <>
      <div className="admin-head">
        <div>
          <p className="admin-kicker">Turnir</p>
          <h1>Turnir sozlamalari</h1>
          <p>Turnir nomi, tavsifi va shiori 3 tilda tahrirlanadi. Sana, joy, muddat, holat va homiylar barcha tillar uchun umumiydir.</p>
        </div>
        <div className="admin-head-actions">
          <Link href="/turnir" target="_blank" className="btn btn-outline btn-sm">
            Turnir sahifasi <AdminIcon name="external" size={15} />
          </Link>
        </div>
      </div>
      <TournamentAdmin initial={initial} />
    </>
  );
}
