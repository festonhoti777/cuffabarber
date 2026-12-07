import { redis, score, listBlocks, listBookings, kosovoToday, kosovoNowTime, addDays } from '../lib/db.js';
import { SERVICES, DAYS_AHEAD, totalOf, normalizePhone, lengthOf, fits, bookingBusy, fromMin, toMin } from '../services.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  try {
    const { date, time, name, phone, services } = req.body || {};
    const today = kosovoToday();
    const cleanName = String(name || '').trim().slice(0, 60);
    const cleanPhone = normalizePhone(phone);
    const chosen = [...new Set(Array.isArray(services) ? services : [])].map(i => SERVICES[i]).filter(Boolean);
    const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= today && date <= addDays(today, DAYS_AHEAD - 1);
    const validTime = /^([01]\d|2[0-3]):[0-5]\d$/.test(time) && !(date === today && time <= kosovoNowTime());
    if (!validDate || !validTime || cleanName.length < 2 || !cleanPhone || !chosen.length) {
      return res.status(400).json({ error: 'invalid' });
    }

    const id = crypto.randomUUID();
    const lock = `lock:${date}`;
    if (!(await redis.set(lock, id, { nx: true, ex: 10 }))) return res.status(409).json({ error: 'taken' });
    try {
      const [items, blocks] = await Promise.all([listBookings(date, date), listBlocks(date, date)]);
      const busy = [
        ...blocks.map(b => ({ from: b.from, to: b.to, status: 'off' })),
        ...items.filter(b => b.status !== 'declined').map(bookingBusy)
      ];
      const length = lengthOf(chosen);
      if (!fits(busy, time, length)) return res.status(409).json({ error: 'taken' });

      await redis.set(`booking:${id}`, {
        id,
        date,
        time,
        end: fromMin(toMin(time) + length),
        name: cleanName,
        phone: cleanPhone,
        service: chosen.map(s => s.n).join(', '),
        total: totalOf(chosen),
        status: 'pending',
        created: Date.now()
      });
      await redis.zadd('bookings', { score: score(date, time), member: id });
    } finally {
      await redis.del(lock);
    }
    res.status(201).json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'server' });
  }
}
