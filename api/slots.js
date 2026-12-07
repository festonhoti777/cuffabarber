import { listBookings, listBlocks, kosovoToday, addDays } from '../lib/db.js';
import { DAYS_AHEAD, bookingBusy } from '../services.js';

export default async function handler(req, res) {
  try {
    const today = kosovoToday();
    const end = addDays(today, DAYS_AHEAD - 1);
    const [items, blocks] = await Promise.all([listBookings(today, end), listBlocks(today, end)]);
    const taken = items.filter(b => b.status !== 'declined').map(b => ({ date: b.date, ...bookingBusy(b) }));
    const off = blocks.map(b => ({ date: b.date, from: b.from, to: b.to, status: 'off' }));
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json([...off, ...taken]);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'server' });
  }
}
