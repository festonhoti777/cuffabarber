import { redis, listBookings, listBlocks, kosovoToday, addDays } from '../lib/db.js';
import { sendSms, smsText } from '../lib/sms.js';
import { DAYS_AHEAD } from '../services.js';

const TIME = /^(([01]\d|2[0-3]):[0-5]\d|24:00)$/;

const authorized = req => Boolean(process.env.ADMIN_PASSWORD) && req.headers['x-admin-password'] === process.env.ADMIN_PASSWORD;

export default async function handler(req, res) {
  if (!authorized(req)) return res.status(401).json({ error: 'unauthorized' });
  try {
    if (req.method === 'GET') {
      const today = kosovoToday();
      const [items, blocks] = await Promise.all([listBookings(today, addDays(today, DAYS_AHEAD - 1)), listBlocks(today)]);
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ bookings: items.filter(b => b.status !== 'declined'), blocks });
    }

    if (req.method === 'POST') {
      const body = req.body || {};

      if (body.action === 'block') {
        const { date, from, to } = body;
        const valid = /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= kosovoToday() && TIME.test(from) && TIME.test(to) && from < to;
        if (!valid) return res.status(400).json({ error: 'invalid' });
        const blockId = crypto.randomUUID();
        await redis.hset('blocks', { [blockId]: { id: blockId, date, from, to } });
        return res.status(201).json({ ok: true });
      }

      if (body.action === 'unblock') {
        if (typeof body.id !== 'string') return res.status(400).json({ error: 'invalid' });
        await redis.hdel('blocks', body.id);
        return res.status(200).json({ ok: true });
      }

      const { id, status } = body;
      if (typeof id !== 'string' || !['approved', 'declined'].includes(status)) return res.status(400).json({ error: 'invalid' });

      const booking = await redis.get(`booking:${id}`);
      if (!booking) return res.status(404).json({ error: 'not_found' });
      if (booking.status === status) return res.status(200).json({ ok: true, sms: false });

      const previousStatus = booking.status;
      booking.status = status;
      await redis.set(`booking:${id}`, booking);
      if (status === 'declined') await redis.del(`slot:${booking.date}:${booking.time}`);

      let sms = false;
      try {
        sms = await sendSms(booking.phone, smsText(booking, previousStatus));
      } catch (e) {
        console.error(e);
      }
      return res.status(200).json({ ok: true, sms });
    }

    res.status(405).json({ error: 'method' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'server' });
  }
}
