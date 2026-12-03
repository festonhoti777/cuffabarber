import { Redis } from '@upstash/redis';

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN
});

const TIME_ZONE = 'Europe/Belgrade';

export const score = (date, time) => Date.parse(`${date}T${time}:00Z`);

export const kosovoToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(new Date());

export const kosovoNowTime = () =>
  new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());

export function addDays(date, n) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export async function listBlocks(fromDate, toDate = '9999-12-31') {
  const all = await redis.hgetall('blocks');
  return Object.values(all || {})
    .filter(b => b.date >= fromDate && b.date <= toDate)
    .sort((a, b) => (a.date + a.from).localeCompare(b.date + b.from));
}

export async function listBookings(fromDate, toDate) {
  const ids = await redis.zrange('bookings', score(fromDate, '00:00'), score(toDate, '23:59'), { byScore: true });
  if (!ids.length) return [];
  const items = await redis.mget(...ids.map(id => `booking:${id}`));
  return items.filter(Boolean);
}
