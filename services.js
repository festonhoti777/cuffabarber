export const SERVICES = [
  { n: 'Qethja', p: 5, l: '5 €', m: 20 },
  { n: 'Rregullimi i mjekrrës', p: 2, l: '2 €', m: 10 },
  { n: 'Vetullat', p: 2, l: '2 €', m: 5 },
  { n: 'Ngjyrosja e flokëve', p: 5, l: '5 €', m: 5 },
  { n: 'Ngjyrosja e mjekrrës', p: 3, l: '3 €', m: 5 },
  { n: 'Depilimi i fytyrës', p: 2, l: '2 – 5 €', from: true, m: 10 },
  { n: 'Tretmani me maska', p: 3, l: '3 € / copë', from: true, m: 15 },
  { n: 'Tretmani me avull + maskat', p: 15, l: '15 €', m: 60 },
  { n: 'Pastrimi i flokëve', p: 1, l: '1 €', m: 0 }
];

export const OPEN = 8 * 60 + 30;
export const CLOSE = 20 * 60;
export const STEP = 35;
export const DAYS_AHEAD = 7;

const WEEKDAYS = ['E diel', 'E hënë', 'E martë', 'E mërkurë', 'E enjte', 'E premte', 'E shtunë'];
const MONTHS = ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'];

export const pad = n => String(n).padStart(2, '0');

export const toMin = t => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

export const isBlocked = (blocks, date, time) =>
  blocks.some(b => b.date === date && toMin(time) < toMin(b.to) && toMin(time) + STEP > toMin(b.from));

export function times() {
  const out = [];
  for (let m = OPEN; m + STEP <= CLOSE; m += STEP) out.push(fromMin(m));
  return out;
}

export const fromMin = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

export const durationOf = list => list.reduce((t, s) => t + s.m, 0);
export const lengthOf = list => Math.max(durationOf(list), 5);

export const bookingBusy = b => ({ from: b.time, to: b.end || fromMin(toMin(b.time) + STEP), status: b.status });

export function schedule(busy) {
  const items = busy
    .map(b => ({ ...b, a: toMin(b.from), z: toMin(b.to) }))
    .filter(b => b.z > OPEN && b.a < CLOSE)
    .sort((x, y) => x.a - y.a);
  const out = [];
  let t = OPEN;
  const fill = until => { for (; t + STEP <= until; t += STEP) out.push({ time: fromMin(t), state: 'free' }); };
  for (const b of items) {
    fill(b.a);
    out.push({ time: fromMin(Math.max(b.a, OPEN)), state: b.status });
    t = Math.max(t, b.z);
  }
  fill(CLOSE);
  return out;
}

export function fits(busy, time, length) {
  const a = toMin(time);
  const z = a + length;
  return z <= CLOSE
    && schedule(busy).some(e => e.time === time && e.state === 'free')
    && !busy.some(b => toMin(b.from) < z && toMin(b.to) > a);
}

export function nice(date) {
  const d = new Date(`${date}T00:00`);
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function totalOf(list) {
  const sum = list.reduce((t, s) => t + s.p, 0);
  return `${list.some(s => s.from) ? 'nga ' : ''}${sum} €`;
}

export function normalizePhone(value) {
  let d = String(value || '').replace(/[^\d+]/g, '');
  if (d.startsWith('00')) d = `+${d.slice(2)}`;
  else if (d.startsWith('0')) d = `+383${d.slice(1)}`;
  else if (d.startsWith('383')) d = `+${d}`;
  if (d.startsWith('+383')) return /^\+383\d{8}$/.test(d) ? d : null;
  return /^\+[1-9]\d{7,14}$/.test(d) ? d : null;
}
