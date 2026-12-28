// A booking request: what the form sends, the WhatsApp message it writes, and what the admin keeps.
import { digits } from './content.ts';

export const STATUSES = ['New', 'Confirmed', 'Done'] as const;
export type Status = (typeof STATUSES)[number];

export type BookingForm = {
  /** id of the session */
  session: string;
  name: string;
  phone: string;
  birth: string;
  date: string;
  time: string;
  /** Time zone of the visitor, like America/New_York */
  zone: string;
  lang: string;
  note: string;
  /** Hidden box. People leave it empty, spam programs fill it in. */
  website: string;
};
export type Booking = { id: string; session: string; price: string; name: string; phone: string; birth: string; date: string; time: string; zone: string; lang: string; note: string; status: Status };

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

type Time = Pick<Booking, 'date' | 'time' | 'zone'>;
const inIndiaAlready = (zone: string) => !zone || /^Asia\/(Kolkata|Calcutta)$/.test(zone);
const words = (d: Date) => `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
const clock = (d: Date) => `${d.getUTCHours() % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, '0')} ${d.getUTCHours() < 12 ? 'am' : 'pm'}`;

/** Sat 2 Jan 2027, 6:30 pm. The place is added for visitors outside India. */
export function when({ date, time, zone }: Time): string {
  const at = new Date(`${date}T${time || '12:00'}:00Z`); // only the written numbers matter here, so UTC keeps them as they are
  if (isNaN(at.getTime())) return '';
  if (!time) return words(at);
  return `${words(at)}, ${clock(at)}${inIndiaAlready(zone) ? '' : ` (${zone.split('/').pop()!.replace(/_/g, ' ')} time)`}`;
}

/** The same moment on a clock in India, for visitors abroad. Empty when it is not needed. */
export function whenInIndia({ date, time, zone }: Time): string {
  const at = Date.parse(`${date}T${time}:00Z`);
  if (!time || inIndiaAlready(zone) || isNaN(at)) return '';
  try {
    const show = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
    /** How far that place is ahead of UTC at a given moment */
    const ahead = (moment: number) => {
      const p = Object.fromEntries(show.formatToParts(moment).map((x) => [x.type, Number(x.value)]));
      return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - moment;
    };
    const moment = at - ahead(at - ahead(at));
    const india = new Date(moment + 5.5 * 3_600_000);
    return `${words(india)}, ${clock(india)}`;
  } catch {
    return ''; // an unknown time zone
  }
}

/** "first" is the line it opens with */
export function whatsappMessage(first: string, form: BookingForm, label: string, price: string): string {
  return [
    first,
    'Name: ' + form.name,
    'Phone: ' + form.phone,
    `Session: ${label} (${price})`,
    'When: ' + when(form),
    whenInIndia(form) && 'In India: ' + whenInIndia(form),
    form.lang && 'Language: ' + form.lang,
    form.birth && 'Birth details: ' + form.birth,
    form.note && 'My question: ' + form.note,
  ].filter(Boolean).join('\n');
}

/** Opens WhatsApp with a reply to the person who asked */
export function replyLink(b: Booking): string {
  const number = digits(b.phone).replace(/^0+/, '');
  const to = number.length === 10 ? '91' + number : number;
  const text = `Namaste ${b.name.split(' ')[0]}, thank you for your request for ${b.session}${b.date ? ' on ' + when(b) : ''}.`;
  return `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
}

/** Takes texts out of something that arrived on the server, none longer than its "max" */
export function reader(input: unknown) {
  const given = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  return (key: string, max: number) => (typeof given[key] === 'string' ? (given[key] as string).trim().slice(0, max) : '');
}

/** Checks a form that arrived on the server. Returns null when it should not be kept. */
export function checkForm(input: unknown): BookingForm | null {
  const text = reader(input);
  const form: BookingForm = {
    session: text('session', 40), name: text('name', 100), phone: text('phone', 24), birth: text('birth', 200),
    date: text('date', 10), time: text('time', 5), zone: text('zone', 60), lang: text('lang', 40), note: text('note', 1500), website: text('website', 100),
  };
  const good = form.name && digits(form.phone).length >= 8 && /^\d{4}-\d\d-\d\d$/.test(form.date) && /^(\d\d:\d\d)?$/.test(form.time);
  if (!good || form.website) return null;
  return { ...form, zone: /^[\w/+-]*$/.test(form.zone) ? form.zone : '' };
}
