import { nice } from '../services.js';

const plain = s => s.replace(/ë/g, 'e').replace(/Ë/g, 'E').replace(/ç/g, 'c').replace(/Ç/g, 'C');

export function smsText(booking, previousStatus) {
  const when = `${nice(booking.date)} ne oren ${booking.time}`;
  if (booking.status === 'approved') return `Cuffa Barber: Termini juaj, ${when}, u konfirmua. Ju presim!`;
  if (previousStatus === 'approved') return `Cuffa Barber: Termini juaj, ${when}, u anulua. Ju lutem rezervoni nje orar tjeter.`;
  return `Cuffa Barber: Na vjen keq, termini juaj, ${when}, nuk mund te pranohet. Ju lutem zgjidhni nje orar tjeter.`;
}

export async function sendSms(to, body) {
  const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: token, TWILIO_FROM: from } = process.env;
  if (!sid || !token || !from) return false;
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams({ To: to, From: from, Body: plain(body) })
  });
  if (!res.ok) throw new Error(`Twilio ${res.status}: ${await res.text()}`);
  return true;
}
