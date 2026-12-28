import ContentEditor from '../../../../components/admin/ContentEditor';
import { getContentAll, getStepsAll, getFaqsAll } from '../../../../lib/db';

export const dynamic = 'force-dynamic';

export default function AdminContentPage() {
  return (
    <>
      <div className="admin-head">
        <div>
          <p className="admin-kicker">Kontent</p>
          <h1>Sayt matnlari</h1>
          <p>Bosh sahifadagi sarlavhalar, izohlar, tugmalar, bosqichlar va savol-javoblarni 3 tilda tahrirlang. Saqlaganingizdan keyin sayt darhol yangilanadi.</p>
        </div>
      </div>
      <ContentEditor initialContent={getContentAll()} initialSteps={getStepsAll()} initialFaqs={getFaqsAll()} />
    </>
  );
}
