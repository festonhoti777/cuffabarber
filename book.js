import { redis, score, listBlocks, kosovoToday, kosovoNowTime, addDays } from '../lib/db.js';
import { SERVICES, DAYS_AHEAD, times, totalOf, normalizePhone, isBlocked } from '../services.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  try {
    const { date, time, name, phone, services } = req.body || {};
    const today = kosovoToday();
    const cleanName = String(name || '').trim().slice(0, 60);
    const cleanPhone = normalizePhone(phone);
    const chosen = [...new Set(Array.isArray(services) ? services : [])].map(i => SERVICES[i]).filter(Boolean);
    const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= today && date <= addDays(today, DAYS_AHEAD - 1);
    const validTime = times().includes(time) && !(date === today && time <= kosovoNowTime());
    if (!validDate || !validTime || cleanName.length < 2 || !cleanPhone || !chosen.length) {
      return res.status(400).json({ error: 'invalid' });
    }

    if (isBlocked(await listBlocks(date, date), date, time)) return res.status(409).json({ error: 'taken' });

    const id = crypto.randomUUID();
    const locked = await redis.set(`slot:${date}:${time}`, id, { nx: true });
    if (!locked) return res.status(409).json({ error: 'taken' });

    await redis.set(`booking:${id}`, {
      id,
      date,
      time,
      name: cleanName,
      phone: cleanPhone,
      service: chosen.map(s => s.n).join(', '),
      total: totalOf(chosen),
      status: 'pending',
      created: Date.now()
    });
    await redis.zadd('bookings', { score: score(date, time), member: id });
    res.status(201).json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'server' });
  }
}
