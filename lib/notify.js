import nodemailer from 'nodemailer';
import { db, getContact, getTelegram } from './db';
import { APPLICATION_STATUSES, SITE_URL } from './defaults';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function appSummary(app) {
  const status = APPLICATION_STATUSES.find((s) => s.value === app.status)?.label || app.status;
  return [
    `<b>Yangi ariza #${app.id}</b>`,
    `<b>Mavzu:</b> ${escapeHtml(app.topic)}`,
    `<b>Maktab:</b> ${escapeHtml(app.school)}`,
    app.district ? `<b>Tuman/shahar:</b> ${escapeHtml(app.district)}` : '',
    `<b>Ism:</b> ${escapeHtml(app.name)}`,
    `<b>Telefon:</b> ${escapeHtml(app.phone)}`,
    app.students ? `<b>O'quvchilar soni:</b> ${app.students}` : '',
    app.format ? `<b>Format:</b> ${escapeHtml(app.format)}` : '',
    app.subjects ? `<b>Fanlar:</b> ${escapeHtml(app.subjects)}` : '',
    app.comment ? `<b>Izoh:</b> ${escapeHtml(app.comment)}` : '',
    `<b>Holat:</b> ${escapeHtml(status)}`,
    `<b>Vaqt:</b> ${escapeHtml(new Date(app.created_at).toLocaleString('uz-UZ', { timeZone: 'Asia/Tashkent' }))}`,
    `<a href="${SITE_URL}/boshqaruv/arizalar">Panelda ko'rish</a>`,
  ]
    .filter(Boolean)
    .join('\n');
}

function appText(app) {
  return appSummary(app)
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"');
}

async function sendEmail(app) {
  const contact = getContact();
  const to = contact.email;
  if (!to) return { status: 'skipped', detail: 'Qabul qiluvchi email ko\'rsatilmagan' };

  const subject = `ExaMock — yangi ariza #${app.id}: ${app.school}`;
  const html = `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#1A1036">
    <h2 style="color:#21104D;margin:0 0 12px">ExaMock — yangi ariza</h2>
    <pre style="white-space:pre-wrap;font-family:Arial,sans-serif;font-size:15px">${appSummary(app)}</pre>
  </div>`;

  try {
    if (process.env.RESEND_API_KEY) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.MAIL_FROM || 'ExaMock <onboarding@resend.dev>',
          to: [to],
          subject,
          html,
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) {
        const text = await res.text();
        return { status: 'error', detail: `Resend xatosi (${res.status}): ${text.slice(0, 240)}` };
      }
      return { status: 'sent', detail: `Email yuborildi: ${to}` };
    }

    if (process.env.SMTP_HOST) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT || 587) === 465,
        auth:
          process.env.SMTP_USER
            ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || '' }
            : undefined,
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 8000,
      });
      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to,
        subject,
        text: appText(app),
        html,
      });
      return { status: 'sent', detail: `Email yuborildi: ${to}` };
    }

    return {
      status: 'skipped',
      detail: 'Email xizmati sozlanmagan. RESEND_API_KEY yoki SMTP_HOST ni o\'rnating.',
    };
  } catch (err) {
    return { status: 'error', detail: `Email yuborilmadi: ${String(err?.message || err).slice(0, 240)}` };
  }
}

async function sendTelegram(app) {
  const { botToken, chatId } = getTelegram();
  if (!botToken || !chatId) {
    return { status: 'skipped', detail: 'Telegram bot sozlanmagan' };
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: appText(app),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(8000),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) {
      return { status: 'error', detail: `Telegram xatosi: ${String(data.description || res.status).slice(0, 240)}` };
    }
    return { status: 'sent', detail: 'Telegram xabari yuborildi' };
  } catch (err) {
    return { status: 'error', detail: `Telegram xabari yuborilmadi: ${String(err?.message || err).slice(0, 240)}` };
  }
}

export async function notifyNewApplication(app, { onlyMissing = false } = {}) {
  const results = [];
  const existing = db
    .prepare('SELECT channel, status FROM notifications WHERE application_id = ? ORDER BY id DESC')
    .all(app.id);
  const latest = (channel) => existing.find((n) => n.channel === channel);

  const tasks = [
    { channel: 'email', run: () => sendEmail(app) },
    { channel: 'telegram', run: () => sendTelegram(app) },
  ];

  for (const task of tasks) {
    const prev = latest(task.channel);
    if (onlyMissing && prev && ['sent', 'skipped'].includes(prev.status)) continue;
    const result = await task.run();
    db.prepare('INSERT INTO notifications (application_id, channel, status, detail, created_at) VALUES (?, ?, ?, ?, ?)').run(
      app.id,
      task.channel,
      result.status,
      result.detail,
      new Date().toISOString()
    );
    results.push({ channel: task.channel, ...result });
  }
  return results;
}

export async function sendTelegramTest(botToken, chatId) {
  try {
    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: '<b>ExaMock</b>\nSinov xabari. Telegram bildirishnomalari ishlayapti.',
        parse_mode: 'HTML',
      }),
      signal: AbortSignal.timeout(8000),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) {
      return { ok: false, detail: String(data.description || `HTTP ${res.status}`) };
    }
    return { ok: true, detail: 'Sinov xabari yuborildi' };
  } catch (err) {
    return { ok: false, detail: String(err?.message || err) };
  }
}

export function getNotificationSummary(applicationId) {
  return db
    .prepare(
      `SELECT channel, status, detail, created_at FROM notifications
       WHERE id IN (SELECT MAX(id) FROM notifications WHERE application_id = ? GROUP BY channel)`
    )
    .all(applicationId);
}
