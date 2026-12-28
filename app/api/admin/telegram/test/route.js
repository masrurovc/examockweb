import { NextResponse } from 'next/server';
import { getTelegram } from '../../../../../lib/db';
import { sendTelegramTest } from '../../../../../lib/notify';
import { requireAdminApi, readJson, badRequest } from '../../../../../lib/adminApi';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
  const auth = await requireAdminApi(request);
  if (auth.error) return auth.error;
  const { data, error } = await readJson(request);
  if (error) return badRequest('So\'rov noto\'g\'ri.');
  const saved = getTelegram();
  const incomingToken = String(data.botToken || '').trim();
  const botToken = incomingToken || saved.botToken;
  const chatId = String(data.chatId || saved.chatId || '').trim();
  if (!botToken) return badRequest('Avval bot tokenini kiriting va saqlang.');
  if (!chatId) return badRequest('Chat ID ni kiriting.');
  if (!/^\d{6,15}:[A-Za-z0-9_-]{20,}$/.test(botToken)) return badRequest('Bot tokeni noto\'g\'ri.');
  if (!/^(-?\d{5,20}|@[A-Za-z0-9_]{4,64})$/.test(chatId)) return badRequest('Chat ID noto\'g\'ri.');
  const result = await sendTelegramTest(botToken, chatId);
  if (!result.ok) return NextResponse.json({ ok: false, error: result.detail }, { status: 502 });
  return NextResponse.json({ ok: true, detail: result.detail });
}
