// What the admin does with the content before it goes on the website. Plain functions, no React.
import { ORIGINAL, PARTS, same, type Content, type Part } from './content.ts';

type Path = (string | number)[];
export const steps = (at: string): Path => at.split('.').map((k) => (/^\d+$/.test(k) ? Number(k) : k));

/** getAt(content, 'hero.photo.y') */
export const getAt = (content: unknown, at: string): any => steps(at).reduce<any>((o, k) => (o == null ? o : o[k]), content);

/** A copy of the content with one value changed */
export function setAt<T>(content: T, at: string, value: unknown): T {
  const go = (o: any, path: Path): any => {
    const copy = Array.isArray(o) ? o.slice() : { ...o };
    copy[path[0]] = path.length > 1 ? go(o[path[0]], path.slice(1)) : value;
    return copy;
  };
  return go(content, steps(at));
}

export const changedParts = (a: Content, b: Content): Part[] => PARTS.filter((p) => a[p] !== b[p] && !same(a[p], b[p]));

/** How many changes are waiting: one for each session and each service page, one for each box in a section */
export function countChanges(draft: Content, live: Content): number {
  let n = 0;
  for (const part of changedParts(draft, live)) {
    if (part === 'order') n += 1;
    else if (part === 'sessions' || part === 'pages') {
      const ids = new Set([...draft[part], ...live[part]].map((s) => s.id));
      const find = (c: Content, id: string) => c[part].find((s) => s.id === id);
      n += [...ids].filter((id) => !same(find(draft, id), find(live, id))).length || 1;
    } else {
      const a = draft[part] as Record<string, unknown>, b = live[part] as Record<string, unknown>;
      n += Object.keys(a).filter((k) => !same(a[k], b[k])).length;
    }
  }
  return n;
}

const NOT_WORDS = ['src', 'url', 'id', 'to', 'art', 'group', 'instagram', 'youtube', 'page', 'facebook', 'whatsapp'];

/** A new year replaces the old one everywhere it is written, but never inside links */
export function changeYear(content: Content, from: string, to: string): Content {
  const old = new RegExp(`\\b${from}\\b`, 'g');
  const go = (x: any, key = ''): any => {
    if (typeof x === 'string') return NOT_WORDS.includes(key) ? x : x.replace(old, to);
    if (Array.isArray(x)) return x.map((v) => go(v));
    if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, go(v, k)]));
    return x;
  };
  const next = /^\d{4}$/.test(from) ? (go(content) as Content) : content;
  return { ...next, year: { ...next.year, year: to } };
}

/** Name of each part of the page, as the admin sees it */
export function partName(id: string, year = ORIGINAL.year.year): string {
  const names: Record<string, string> = {
    site: 'Top bar', hero: 'Top of the page', facts: 'Experience and rating', need: 'Quick questions', year: year + ' prediction', tarot: 'Tarot',
    svc: 'All sessions', care: 'Counselling and self-love', akashic: 'Akashic records', chakra: 'Seven chakras', feedback: 'Client feedback',
    moon: 'Full moon and new moon', about: 'About Ritashu', watch: 'Videos and reels', pets: 'Pets', steps: 'Booking steps', questions: 'Questions and answers', book: 'Booking form', footer: 'Bottom of the page',
    words: 'Buttons and small words', pages: 'Service pages', privacy: 'Privacy page', seo: 'Google and shared links',
  };
  return names[id] ?? '';
}
