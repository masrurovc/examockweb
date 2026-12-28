import { redirect } from 'next/navigation';
import LoginForm from '../../../components/admin/LoginForm';
import { getAdminUser } from '../../../lib/auth';
import { getAdminCount } from '../../../lib/db';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Boshqaruv paneli',
  description: 'ExaMock boshqaruv paneli',
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminLoginPage() {
  const user = await getAdminUser();
  if (user) redirect('/boshqaruv');
  const setup = getAdminCount() === 0;
  return <LoginForm setup={setup} />;
}
