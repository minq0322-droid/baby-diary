// 2026-12-01 (작가): 새 글·댓글·좋아요 푸시 알림 발송.
// GET  → 브라우저가 구독할 때 쓰는 공개 키(applicationServerKey).
// POST → DB 트리거·cron 이 깨운다. 보낼 차례가 된 알림을 가져와 보낸다. 누가 불러도
//        보낼 차례인 것만 보내므로 비밀 값이 필요 없다(--no-verify-jwt 로 배포).
import * as webpush from 'jsr:@negrel/webpush@0.5.0';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { collapsePages, pushMessage, seoulToday, type PushEvent, type PushPayload } from './message.ts';

type Device = { endpoint: string; p256dh: string; auth: string };
type BatchEvent = PushEvent & { devices: Device[] };

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
};

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const vapidKeys = await webpush.importVapidKeys(JSON.parse(Deno.env.get('VAPID_KEYS')!), {
  extractable: false,
});
const server = await webpush.ApplicationServer.new({
  contactInformation: Deno.env.get('VAPID_SUBJECT') ?? 'mailto:push@example.invalid',
  vapidKeys,
});
const publicKey = await webpush.exportApplicationServerKey(vapidKeys);

async function send(device: Device, payload: PushPayload): Promise<void> {
  const subscriber = server.subscribe({
    endpoint: device.endpoint,
    keys: { p256dh: device.p256dh, auth: device.auth },
  });
  try {
    await subscriber.pushTextMessage(JSON.stringify(payload), {
      ttl: 60 * 60 * 24,
      urgency: webpush.Urgency.High,
      topic: payload.tag.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32),
    });
  } catch (error) {
    const status = error instanceof webpush.PushMessageError ? error.response.status : 0;
    // The device unsubscribed or the app was removed: forget it.
    if (status === 404 || status === 410) await db.rpc('drop_push_device', { p_endpoint: device.endpoint });
    else console.error('push failed', status, String(error));
  }
}

async function deliver(): Promise<number> {
  const { data, error } = await db.rpc('take_push_batch');
  if (error) throw error;
  const events = (data ?? []) as BatchEvent[];
  const today = seoulToday(new Date());
  const jobs: Promise<void>[] = [];
  for (const item of collapsePages(events)) {
    const payload = 'summary' in item ? item.summary : pushMessage(item, today);
    const devices = 'summary' in item
      ? (events.find((event) => event.pageId === item.summary.pageId)?.devices ?? [])
      : (item as BatchEvent).devices;
    if (!payload) continue;
    for (const device of devices) jobs.push(send(device, payload));
  }
  await Promise.all(jobs);
  return jobs.length;
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
  if (request.method === 'GET') {
    return Response.json({ publicKey }, { headers: cors });
  }
  try {
    const sent = await deliver();
    return Response.json({ sent }, { headers: cors });
  } catch (error) {
    console.error('push batch failed', String(error));
    return Response.json({ error: 'failed' }, { status: 500, headers: cors });
  }
});
