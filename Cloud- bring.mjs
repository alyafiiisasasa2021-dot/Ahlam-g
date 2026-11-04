import { TikTokLiveConnection, WebcastEvent } from 'tiktok-live-connector';

const TIKTOK_USERNAME = (process.env.TIKTOK_USERNAME || 'pharmacist.ss')
  .trim()
  .replace(/^@/, '');
const WEBHOOK_URL = (
  process.env.TIKTOK_WEBHOOK_URL || process.env.WEBHOOK_URL || ''
).trim();
const WEBHOOK_SECRET = (process.env.TIKTOK_WEBHOOK_SECRET || '').trim();

if (!WEBHOOK_URL) {
  console.error('Missing TIKTOK_WEBHOOK_URL');
  process.exit(1);
}

const tiktokLive = new TikTokLiveConnection(TIKTOK_USERNAME, {
  processInitialData: false,
  enableExtendedGiftInfo: true,
});

async function forward(payload) {
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (WEBHOOK_SECRET) headers['x-webhook-secret'] = WEBHOOK_SECRET;
    const res = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    console.log(res.ok ? 'Forwarded:' : `HTTP ${res.status} for`, payload.event);
  } catch (e) {
    console.error('Forward failed:', e.message);
  }
}

tiktokLive.on(WebcastEvent.CHAT, (d) => {
  const u = d.user || {};
  forward({
    event: 'chat',
    msgId: String(d.common?.msgId ?? d.msgId ?? ''),
    uniqueId: u.uniqueId ?? d.uniqueId,
    nickname: u.nickname ?? d.nickname,
    comment: d.comment,
    profilePictureUrl: u.profilePicture?.url?.[0] ?? d.profilePictureUrl,
  });
});

tiktokLive.on(WebcastEvent.GIFT, (d) => {
  if (d.giftDetails?.giftType === 1 && !d.repeatEnd) return;
  const u = d.user || {};
  forward({
    event: 'gift',
    msgId: String(d.common?.msgId ?? d.msgId ?? ''),
    uniqueId: u.uniqueId ?? d.uniqueId,
    nickname: u.nickname ?? d.nickname,
    giftName: d.giftDetails?.giftName ?? d.giftName,
  });
});

try {
  const state = await tiktokLive.connect();
  console.log(`Connected to room ${state.roomId} (@${TIKTOK_USERNAME})`);
} catch (e) {
  console.error('Could not connect:', e.message);
  process.exit(1);
}
