// Everything the website shows: its shape, the original version, and the rules for laying saved edits over it.
import file from '../content/site.json' with { type: 'json' };

export type Photo = { src: string; alt: string; y: number };
export type Pair = { a: string; b: string };
export type Group = 'tarot' | 'year' | 'read' | 'chart' | 'heal' | 'care' | 'pets';
export type Session = {
  id: string;
  group: Group;
  art: string;
  name: string;
  inr: number | '';
  usd: number | '';
  time: string;
  about: string;
  good: string;
  ready: string;
  adult: boolean;
  birth: boolean;
  on: boolean;
};
/** A page of its own for one service, so that search engines can find it */
export type Page = {
  /** Its address: thehighpriestess.in/<id> */
  id: string;
  on: boolean;
  name: string;
  title: string;
  /** For search engines */
  text: string;
  hindi: string;
  about: string;
  /** One question on each line */
  asks: string;
  /** Ids of its sessions, with spaces between them */
  with: string;
  photo: Photo;
};
export type SectionId = 'need' | 'year' | 'tarot' | 'svc' | 'care' | 'akashic' | 'chakra' | 'feedback' | 'moon' | 'about' | 'watch' | 'pets' | 'steps' | 'questions' | 'book';

export type Content = {
  site: { short: string; book: string };
  /** The movable sections, from top to bottom */
  order: { id: SectionId; on: boolean }[];
  hero: { title: string; by: string; hindi: string; text: string; button: string; note: string; photo: Photo };
  facts: { on: boolean; items: Pair[] };
  need: { menu: string; title: string; text: string; items: { q: string; to: string }[] };
  year: { menu: string; year: string; title: string; text: string; items: Pair[] };
  tarot: { menu: string; title: string; text: string; photo: Photo };
  svc: { menu: string; title: string };
  care: { menu: string; title: string; text: string; note: string; photo: Photo };
  akashic: { menu: string; title: string; text: string; button: string; photo: Photo };
  chakra: { menu: string; title: string; text: string; button: string; photo: Photo; dots: boolean; items: Pair[] };
  feedback: {
    menu: string; title: string; text: string; note: string;
    /** The form where visitors leave feedback */
    give: string; giveName: string; giveText: string; giveNote: string; giveButton: string; giveThanks: string; giveFailed: string;
    /** "id" is there when a visitor wrote it in the form */
    items: { id: string; t: string; q: string; g: string }[];
  };
  moon: { menu: string; title: string; text: string; button: string; photo: Photo; items: Pair[] };
  about: { menu: string; title: string; text: string; photo1: Photo; photo2: Photo; photo3: Photo };
  watch: {
    menu: string; title: string; text: string; facts: string; button: string; items: { url: string; t: string; s: string; len: string; views: string }[];
    /** Instagram, under the YouTube videos */
    reelsTitle: string; reelsButton: string; reels: { url: string; tag: string; t: string; s: string }[];
  };
  pets: { menu: string; title: string; text: string; button: string; photo1: Photo; photo2: Photo; photo3: Photo; photo4: Photo };
  steps: { menu: string; title: string; items: Pair[] };
  questions: { menu: string; title: string; items: { q: string; a: string }[] };
  book: { menu: string; title: string; text: string };
  footer: { text: string };
  contact: {
    whatsapp: string;
    hello: string;
    instagram: string;
    instagramName: string;
    youtube: string;
    youtubeName: string;
    page: string;
    pageName: string;
    facebook: string;
    facebookName: string;
  };
  sessions: Session[];
  /** Words in the booking form */
  form: {
    name: string; phone: string; session: string; choose: string; missing: string; birth: string; birthHint: string; date: string; time: string;
    lang: string; langs: string; note: string; adult: string; button: string; privacy: string; ready: string; open: string; first: string;
  };
  /** Small words used in many places */
  words: Record<
    'chat' | 'services' | 'now' | 'book' | 'bookThis' | 'good' | 'ready' | 'noPrice' | 'swipe' | 'english' | 'views' | 'reel' | 'privacy' | 'all' | Group | 'healTab' | 'careTab'
    | 'asks' | 'prices' | 'ask' | 'more' | 'lostTitle' | 'lostText' | 'lostButton', string>;
  /** What search engines and link previews show for the main page */
  seo: { title: string; text: string; keywords: string };
  privacy: { title: string; items: Pair[] };
  pages: Page[];
};
export type Part = keyof Content;

export const ORIGINAL = file as Content;
export const PARTS = Object.keys(ORIGINAL) as Part[];

/** An empty item for every list. It is what the "Add" buttons create, and the shape each item is checked against. */
export const BLANK: Record<string, object> = {
  order: { id: '', on: true },
  'facts.items': { a: '', b: '' },
  'need.items': { q: '', to: 't30' },
  'year.items': { a: '', b: '' },
  'chakra.items': { a: '', b: '' },
  'feedback.items': { id: '', t: '', q: '', g: '' },
  'moon.items': { a: '', b: '' },
  'watch.items': { url: '', t: '', s: '', len: '', views: '' },
  'watch.reels': { url: '', tag: '', t: '', s: '' },
  'steps.items': { a: '', b: '' },
  'questions.items': { q: '', a: '' },
  sessions: { id: '', group: 'read', art: 'growing-moon', name: '', inr: '', usd: '', time: '', about: '', good: '', ready: '', adult: false, birth: false, on: true },
  'privacy.items': { a: '', b: '' },
  pages: { id: '', on: true, name: '', title: '', text: '', hindi: '', about: '', asks: '', with: '', photo: ORIGINAL.hero.photo },
};

/** Card pictures, in public/cards */
export const CARDS: [string, string][] = [
  ['new-moon', 'New moon'], ['half-moon', 'Half moon'], ['growing-moon', 'Growing moon'], ['full-moon', 'Full moon'],
  ['angel-wings', 'Angel wings'], ['twin-flames', 'Twin flames'], ['open-book', 'Open book'], ['birth-chart', 'Birth chart'],
  ['numbers', 'Numbers'], ['pink-candle', 'Pink candle'], ['black-candle', 'Black candle'], ['meditation', 'Meditation'],
  ['rising-energy', 'Rising energy'], ['moon-cycle', 'Moon cycle'], ['sun-and-clouds', 'Sun and clouds'], ['two-hearts', 'Two hearts'],
  ['heart-and-lotus', 'Heart and lotus'], ['paw', 'Paw'],
];

// ---- what admin saved, kept apart from the original

/** Saved edits, part by part. "at" is when that part was last saved. */
export type Saved = { [K in Part]?: { now: Content[K]; at: number } };
export type Stamps = { [K in Part]?: number };

export const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);

/** The website as it is now: the original with every saved part laid over it. */
export function merge(saved: Saved): Content {
  const out = { ...ORIGINAL } as Record<Part, unknown>;
  for (const part of PARTS) if (saved[part]) out[part] = clean(part, saved[part].now);
  const content = out as Content;
  return { ...content, order: fullOrder(content.order) };
}

export function stampsOf(saved: Saved): Stamps {
  return Object.fromEntries(PARTS.filter((p) => saved[p]).map((p) => [p, saved[p]!.at]));
}

/** Sections added to the code later join a saved order next to their original neighbour. */
function fullOrder(order: Content['order']): Content['order'] {
  const known = ORIGINAL.order.map((o) => o.id);
  const seen = new Set<string>();
  const out = order.filter((o) => known.includes(o.id) && !seen.has(o.id) && seen.add(o.id));
  known.forEach((id, i) => {
    if (seen.has(id)) return;
    const before = known.slice(0, i).reverse().find((x) => seen.has(x));
    out.splice(out.findIndex((o) => o.id === before) + 1, 0, ORIGINAL.order[i]);
    seen.add(id);
  });
  return out.map((o) => (o.id === 'book' ? { ...o, on: true } : o));
}

/** Keeps only what belongs in this part. Anything that does not fit is replaced by the original. */
export function clean<K extends Part>(part: K, value: unknown): Content[K] {
  return fit(ORIGINAL[part], value, part) as Content[K];
}

const LINKS = ['url', 'instagram', 'youtube', 'page', 'facebook'];
/** In the order they are shown */
export const GROUPS: Group[] = ['tarot', 'year', 'read', 'chart', 'heal', 'care', 'pets'];

function fit(shape: unknown, value: unknown, path: string): unknown {
  const key = path.slice(path.lastIndexOf('.') + 1);
  if (Array.isArray(shape)) {
    if (!Array.isArray(value)) return shape;
    return value.slice(0, 100).map((item) => fit(BLANK[path], item, path + '.*'));
  }
  if (shape && typeof shape === 'object') {
    const given = value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
    return Object.fromEntries(Object.entries(shape).map(([k, v]) => [k, k in given ? fit(v, given[k], path + '.' + k) : v]));
  }
  if (key === 'inr' || key === 'usd') return typeof value === 'number' && value > 0 && value < 1e7 ? Math.round(value) : '';
  if (typeof value !== typeof shape) return shape;
  if (typeof value === 'number') return Math.min(100, Math.max(0, Math.round(value)));
  if (typeof value !== 'string') return value;
  if (key === 'src') return /^\/(photos|uploads)\/[\w-]+\.(jpg|png|webp)$/.test(value) ? value : shape;
  if (LINKS.includes(key)) return link(value);
  if (key === 'whatsapp') return digits(value).slice(0, 15);
  if (key === 'id' || key === 'to') return value.replace(/[^\w-]/g, '').slice(0, 40);
  if (key === 'group') return GROUPS.includes(value as Group) ? value : shape;
  if (key === 'art') return CARDS.some(([name]) => name === value) ? value : shape;
  if (/^(form\.|words\.|feedback\.give)/.test(path) && !value.trim()) return shape; // a button or a box without its words would be useless
  return value.slice(0, 5000);
}

export const digits = (text: string) => text.replace(/\D/g, '');

/** Makes a typed link safe to open: https only, or empty when it is not a web address. */
export function link(typed: string): string {
  const text = typed.trim().replace(/^http:/i, 'https:');
  if (!text) return '';
  try {
    const url = new URL(/^https:\/\//i.test(text) ? text : 'https://' + text);
    // a copied Instagram link ends in a code that points back to the person who copied it
    if (/(^|\.)instagram\.com$/.test(url.hostname)) url.search = '';
    return url.protocol === 'https:' && url.hostname.includes('.') && !url.username ? url.href : '';
  } catch {
    return '';
  }
}

/** Addresses that already lead somewhere else */
const TAKEN = ['admin', 'privacy', 'uploads'];

/** Reasons not to put a change on the website yet, in words for the admin */
export function problem(content: Content): string {
  const number = digits(content.contact.whatsapp);
  if (number.length < 8 || (number.length === 10 && /^[6-9]/.test(number)))
    return 'The WhatsApp number looks incomplete. Start with the country code, like 91 for India.';
  const ids = content.sessions.map((s) => s.id);
  if (new Set(ids).size !== ids.length) return 'Two sessions got mixed up. Press Undo and try again.';
  const pages = content.pages.map((p) => p.id);
  if (pages.some((id) => !id || TAKEN.includes(id)) || new Set(pages).size !== pages.length)
    return 'Every service page needs an address of its own. One is empty, used twice, or taken by another part of the website.';
  return '';
}
