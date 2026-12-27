// The sign-in kept in the browser: an end date and a signature made with the admin password.
// Nobody can write one without the password, and a new password ends every old sign-in.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const TICKET_DAYS = 30;

const hash = (text: string) => createHash('sha256').update(text).digest();
/** Takes the same time for every wrong text, so the time gives no hint */
export const sameText = (a: string, b: string) => timingSafeEqual(hash(a), hash(b));

const signature = (until: string, password: string) => createHmac('sha256', password).update('admin until ' + until).digest('hex');

export function makeTicket(password: string, now = Date.now()): string {
  const until = String(now + TICKET_DAYS * 86_400_000);
  return `${until}.${signature(until, password)}`;
}

export function goodTicket(ticket: string, password: string, now = Date.now()): boolean {
  const [until, signed = ''] = ticket.split('.');
  return password !== '' && Number(until) > now && sameText(signed, signature(until, password));
}
