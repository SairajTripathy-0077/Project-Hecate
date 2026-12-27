// Turns the saved content into what the page shows: price texts, names, menus, section colours.
// No React in here, so it can be tested on its own (see tests/).
import { digits, type Content, type Group, type SectionId, type Session } from './content.ts';

export type Shown = Session & { price: string; label: string };
export type Place = { id: SectionId; bg: string; from: string; curve: boolean };

export const GROUP_NAMES: [Group, string][] = [
  ['tarot', 'Tarot'], ['year', 'prediction'], ['read', 'Readings'], ['chart', 'Charts'], ['heal', 'Healing and energy'],
  ['care', 'Counselling and self-love'], ['pets', 'Pets'],
];
export const groupName = (group: Group, year: string) => (group === 'year' ? year + ' prediction' : GROUP_NAMES.find(([id]) => id === group)![1]);

/** ₹9,999 / $200. With no price at all: "Price on WhatsApp". */
export function money(s: Pick<Session, 'inr' | 'usd'>): string {
  const both = [s.inr ? '₹' + s.inr.toLocaleString('en-IN') : '', s.usd ? '$' + s.usd.toLocaleString('en-US') : ''];
  return both.filter(Boolean).join(' / ') || 'Price on WhatsApp';
}

/** The full name of a session, clear on its own in the booking form and the WhatsApp message */
export function label(s: Session, year: string): string {
  if (s.group === 'tarot') return 'Tarot, ' + s.name;
  if (s.group === 'year') return year + ' prediction, ' + s.name.toLowerCase();
  return s.name + (s.adult ? ' (18+)' : '');
}

const ROSE = '#8E1049', WHITE = '#FFFFFF', BLUSH = '#FDEFF4', PETS = '#F9CEDD';
const DARK: SectionId[] = ['year', 'akashic', 'chakra', 'moon', 'book'];

/** Light sections take turns in white and blush. A rose section opens with a curve in the colour above it. */
export function layout(order: Content['order']): Place[] {
  let next = WHITE, above = WHITE;
  return order.filter((o) => o.on).map(({ id }) => {
    const place: Place = { id, bg: WHITE, from: above, curve: false };
    if (DARK.includes(id)) {
      place.curve = above !== ROSE;
      above = ROSE;
      next = BLUSH;
    } else if (id === 'pets') {
      above = PETS;
      next = WHITE;
    } else {
      place.bg = above = next;
      next = next === WHITE ? BLUSH : WHITE;
    }
    return place;
  });
}

export const paragraphs = (text: string) => text.split('\n').filter((line) => line.trim());

/** Cuts a text at its phone numbers, so each number can be pressed to call it. Every second piece is a number. */
export const withNumbers = (text: string) => text.split(/(\+?\d[\d-]+\d)/);

const filled = <T,>(items: T[], key: keyof T) => items.filter((it) => String(it[key]).trim());

export function buildSite(c: Content) {
  const year = c.year.year;
  const sessions: Shown[] = c.sessions.filter((s) => s.on && s.name.trim()).map((s) => ({ ...s, price: money(s), label: label(s, year) }));
  const byId = (id: string) => sessions.find((s) => s.id === id);
  const inGroup = (group: Group) => sessions.filter((s) => s.group === group);
  const priced = sessions.filter((s) => s.inr).sort((a, b) => Number(a.inr) - Number(b.inr));
  const number = digits(c.contact.whatsapp);
  const whatsapp = (text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
  const on = (id: SectionId) => c.order.some((o) => o.id === id && o.on);
  return {
    // empty items never reach the page
    c: {
      ...c,
      facts: { ...c.facts, items: filled(c.facts.items, 'a') },
      feedback: { ...c.feedback, items: filled(c.feedback.items, 'q') },
      moon: { ...c.moon, items: filled(c.moon.items, 'a') },
      watch: { ...c.watch, items: filled(c.watch.items, 't'), reels: filled(c.watch.reels, 't') },
      steps: { ...c.steps, items: filled(c.steps.items, 'a') },
      questions: { ...c.questions, items: filled(c.questions.items, 'q') },
    },
    sessions,
    byId,
    places: layout(c.order),
    menu: c.order.filter((o) => o.on && c[o.id].menu).map((o) => ({ name: c[o.id].menu, href: '#s-' + o.id })),
    lowest: priced[0]?.price ?? '',
    asks: filled(c.need.items, 'q').flatMap((a) => (byId(a.to) ? [{ q: a.q, session: byId(a.to)! }] : [])),
    tarot: inGroup('tarot'),
    plans: inGroup('year'),
    care: inGroup('care'),
    /** "Every session, explained". Counselling has its own section with a photo, and joins this list when that section is off. */
    others: sessions.filter((s) => s.group !== 'tarot' && s.group !== 'year' && !(s.group === 'care' && on('care'))),
    pet: inGroup('pets')[0],
    groups: GROUP_NAMES.map(([id]) => ({ id, name: groupName(id, year), items: inGroup(id) })).filter((g) => g.items.length),
    servicesHref: on('tarot') ? '#s-tarot' : '#s-svc',
    whatsapp,
    hello: whatsapp(c.contact.hello),
    /** +91 85957 99705 */
    phone: '+' + [number.slice(0, -10), number.slice(-10, -5), number.slice(-5)].filter(Boolean).join(' '),
  };
}
export type SiteView = ReturnType<typeof buildSite>;
