import ExcelJS from 'exceljs';
import { db } from '../../../../../lib/db';
import { APPLICATION_STATUSES } from '../../../../../lib/defaults';
import { requireAdminApi } from '../../../../../lib/adminApi';
import { formatDateUz } from '../../../../../lib/utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;

  const status = new URL(request.url).searchParams.get('status') || '';
  const rows = status
    ? db.prepare('SELECT * FROM applications WHERE status = ? ORDER BY id DESC').all(status)
    : db.prepare('SELECT * FROM applications ORDER BY id DESC').all();

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'ExaMock';
  workbook.created = new Date();
  const sheet = workbook.addWorksheet('Arizalar', { views: [{ state: 'frozen', ySplit: 1 }] });

  sheet.columns = [
    { header: 'ID', key: 'id', width: 7 },
    { header: 'Sana', key: 'created_at', width: 22 },
    { header: 'Mavzu', key: 'topic', width: 24 },
    { header: 'Maktab', key: 'school', width: 32 },
    { header: 'Tuman / shahar', key: 'district', width: 22 },
    { header: 'Ism', key: 'name', width: 26 },
    { header: 'Telefon', key: 'phone', width: 20 },
    { header: 'O\'quvchilar soni', key: 'students', width: 14 },
    { header: 'Format', key: 'format', width: 24 },
    { header: 'Fanlar', key: 'subjects', width: 28 },
    { header: 'Izoh', key: 'comment', width: 40 },
    { header: 'Holat', key: 'status', width: 16 },
    { header: 'Ichki izoh', key: 'admin_note', width: 36 },
  ];

  const statusLabel = (v) => APPLICATION_STATUSES.find((s) => s.value === v)?.label || v;
  for (const r of rows) {
    sheet.addRow({
      id: r.id,
      created_at: formatDateUz(r.created_at, { withTime: true }),
      topic: r.topic,
      school: r.school,
      district: r.district,
      name: r.name,
      phone: r.phone,
      students: r.students ?? '',
      format: r.format,
      subjects: r.subjects,
      comment: r.comment,
      status: statusLabel(r.status),
      admin_note: r.admin_note,
    });
  }

  const header = sheet.getRow(1);
  header.height = 26;
  header.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, name: 'Arial', size: 10 };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF21104D' } };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
  });
  sheet.eachRow((row, idx) => {
    if (idx === 1) return;
    row.height = 20;
    row.eachCell({ includeEmpty: true }, (cell) => {
      cell.font = { name: 'Arial', size: 10, color: { argb: 'FF1A1036' } };
      cell.alignment = { vertical: 'top', wrapText: true };
    });
  });
  sheet.autoFilter = { from: 'A1', to: { row: 1, column: sheet.columns.length } };

  const buffer = Buffer.from(await workbook.xlsx.writeBuffer());
  const date = new Date().toISOString().slice(0, 10);
  return new Response(buffer, {
    status: 200,
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="examock-arizalar-${date}.xlsx"`,
      'Content-Length': String(buffer.length),
      'Cache-Control': 'no-store',
    },
  });
}
