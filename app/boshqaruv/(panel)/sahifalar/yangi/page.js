import PageBuilder from '../../../../../components/admin/PageBuilder';

export const dynamic = 'force-dynamic';

export default function AdminNewPage() {
  return (
    <>
      <div className="admin-head">
        <div>
          <p className="admin-kicker">Sahifalar</p>
          <h1>Yangi sahifa yaratish</h1>
        </div>
      </div>
      <PageBuilder page={null} />
    </>
  );
}
