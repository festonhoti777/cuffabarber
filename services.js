export const SERVICES = [
  { n: 'Qethja', p: 5, l: '5 €' },
  { n: 'Rregullimi i mjekrrës', p: 2, l: '2 €' },
  { n: 'Vetullat', p: 2, l: '2 €' },
  { n: 'Ngjyrosja e flokëve', p: 5, l: '5 €' },
  { n: 'Ngjyrosja e mjekrrës', p: 3, l: '3 €' },
  { n: 'Depilimi i fytyrës', p: 2, l: '2 – 5 €', from: true },
  { n: 'Tretmani me maska', p: 3, l: '3 € / copë', from: true },
  { n: 'Tretmani me avull + maskat', p: 15, l: '15 €' },
  { n: 'Pastrimi i flokëve', p: 1, l: '1 €' }
];

export const OPEN = 8 * 60 + 30;
export const CLOSE = 20 * 60;
export const STEP = 35;
export const DAYS_AHEAD = 7;

const WEEKDAYS = ['E diel', 'E hënë', 'E martë', 'E mërkurë', 'E enjte', 'E premte', 'E shtunë'];
const MONTHS = ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'];

export const pad = n => String(n).padStart(2, '0');

const toMin = t => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

export const isBlocked = (blocks, date, time) =>
  blocks.some(b => b.date === date && toMin(time) < toMin(b.to) && toMin(time) + STEP > toMin(b.from));

export function times() {
  const out = [];
  for (let m = OPEN; m + STEP <= CLOSE; m += STEP) out.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
  return out;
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
