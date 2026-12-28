import 'server-only';
import { randomBytes } from 'node:crypto';
import { unstable_cache } from 'next/cache';
import { cache } from 'react';
import { STATUSES, type Booking, type BookingForm, type Status } from './booking';
import { clean, merge, ORIGINAL, PARTS, problem, same, stampsOf, type Content, type Part, type Saved, type Stamps } from './content';
import type { Message } from './feedback';
import { label, money } from './view';
import { box, inBlob, text } from './store';

// ---- the content of the website

const KEY = 'site.json';

async function readSaved(): Promise<{ saved: Saved; version: string }> {
  const found = await (await box('content')).read(KEY);
  return found ? { saved: JSON.parse(text(found.data)) as Saved, version: found.version } : { saved: {}, version: '' };
}

/** A save in the admin renews what carries this tag */
export const CONTENT_TAG = 'content';
// Vercel's free plan allows 10,000 reads of the storage a month, so visits share one copy. It is renewed at every save, and each hour to be safe.
const sharedCopy = unstable_cache(async () => (await readSaved()).saved, ['saved-content', process.env.VERCEL_ENV ?? ''], { tags: [CONTENT_TAG], revalidate: 3600 });
const savedForVisitors = async () => (inBlob() ? sharedCopy() : (await readSaved()).saved);

/** Gives up after a while, so that slow storage never keeps a visitor waiting */
function within<T>(ms: number, work: Promise<T>): Promise<T> {
  let timer: NodeJS.Timeout;
  const late = new Promise<never>((_, no) => { timer = setTimeout(() => no(new Error('The storage took too long')), ms); });
  return Promise.race([work, late]).finally(() => clearTimeout(timer));
}

let newest: Content | null = null; // the last content this server has read

/** For visitors. If the storage cannot be reached in time the website stays up: with the last content, or without prices, because the original ones may be old. */
export const contentForVisitors = cache(async (): Promise<Content> => {
  try {
    newest = merge(await within(5000, savedForVisitors()));
    return newest;
  } catch (e) {
    console.error('Saved content could not be read:', e);
    return newest ?? { ...ORIGINAL, sessions: ORIGINAL.sessions.map((s) => ({ ...s, inr: '', usd: '' })) };
  }
});

/** For the admin. This one fails loudly: saving over content that could not be read would lose edits. */
export async function contentForAdmin(): Promise<{ content: Content; stamps: Stamps }> {
  const { saved } = await within(8000, readSaved());
  return { content: merge(saved), stamps: stampsOf(saved) };
}

/** "saved" and "stamps" hold only the parts that were just saved. */
export type SaveResult = { ok: true; saved: Partial<Content>; stamps: Stamps } | { ok: false; why: 'newer' | 'check' | 'busy'; text?: string };

/** Saves the changed parts. A part that someone else saved in the meantime is not overwritten, unless "force" is set. */
export async function saveParts(changes: Partial<Record<Part, unknown>>, stamps: Stamps, force = false): Promise<SaveResult> {
  const parts = PARTS.filter((p) => p in changes);
  const store = await box('content');
  for (let tries = 0; tries < 4; tries++) {
    const { saved, version } = await readSaved();
    if (!force && parts.some((p) => (saved[p]?.at ?? 0) !== (stamps[p] ?? 0))) return { ok: false, why: 'newer' };
    const next: Record<string, unknown> = { ...saved };
    for (const part of parts) {
      const now = clean(part, changes[part]);
      if (same(now, ORIGINAL[part])) delete next[part];
      else next[part] = { now, at: Date.now() };
    }
    const content = merge(next as Saved);
    const wrong = problem(content);
    if (wrong) return { ok: false, why: 'check', text: wrong };
    // The first save of a day keeps a copy of how the website was before it.
    if (version) await store.write(`before-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(saved), 'new');
    if (await store.write(KEY, JSON.stringify(next), version ? { version } : 'new'))
      return { ok: true, saved: Object.fromEntries(parts.map((p) => [p, content[p]])), stamps: Object.fromEntries(parts.map((p) => [p, (next as Saved)[p]?.at ?? 0])) };
  }
  return { ok: false, why: 'busy' };
}

// ---- booking requests, one file for each

const PAGE = 60;
// The time comes first in the name, so names in order are requests in order.
const newId = () => new Date().toISOString().replace(/[:.]/g, '-') + '-' + randomBytes(4).toString('hex');

export async function addBooking(form: BookingForm): Promise<void> {
  const content = await contentForVisitors();
  const session = content.sessions.find((s) => s.id === form.session && s.on);
  if (!session) return;
  const { website: _, ...kept } = form;
  const id = newId();
  const booking: Booking = { ...kept, id, session: label(session, content), price: money(session, content), status: 'New' };
  await (await box('bookings')).write(id + '.json', JSON.stringify(booking), 'new');
}

/** Newest first, 60 at a time. "after" is the id of the last one already shown. */
export async function listBookings(after = ''): Promise<{ bookings: Booking[]; more: boolean }> {
  const store = await box('bookings');
  const keys = (await store.keys()).sort().reverse().filter((k) => !after || k < after + '.json');
  const found = await Promise.all(keys.slice(0, PAGE).map((k) => store.read(k)));
  return { bookings: found.flatMap((f) => (f ? [JSON.parse(text(f.data)) as Booking] : [])), more: keys.length > PAGE };
}

export async function setBookingStatus(id: string, status: Status): Promise<void> {
  const store = await box('bookings');
  const found = await store.read(id + '.json');
  if (!found || !STATUSES.includes(status)) return;
  await store.write(id + '.json', JSON.stringify({ ...JSON.parse(text(found.data)), status }), { version: found.version });
}

export async function removeBooking(id: string): Promise<void> {
  await (await box('bookings')).remove(id + '.json');
}

// ---- feedback from visitors, all of it in one small file, so that a look at it costs one read

const WAITING = 'waiting.json';

export async function listFeedback(): Promise<Message[]> {
  const found = await (await box('feedback')).read(WAITING);
  return found ? (JSON.parse(text(found.data)) as Message[]) : [];
}

/** False when "make" refuses with null, or when too many others were writing at the same moment */
async function changeFeedback(make: (all: Message[]) => Message[] | null): Promise<boolean> {
  const store = await box('feedback');
  for (let tries = 0; tries < 4; tries++) {
    const found = await store.read(WAITING);
    const all = found ? (JSON.parse(text(found.data)) as Message[]) : [], next = make(all);
    if (!next) return false;
    if (next.length === all.length || (await store.write(WAITING, JSON.stringify(next), found ? { version: found.version } : 'new'))) return true;
  }
  return false;
}

// At most 200 wait at a time, so that spam can not fill the storage.
export const addFeedback = (message: Omit<Message, 'id'>) => changeFeedback((all) => (all.length < 200 ? [{ id: newId(), ...message }, ...all] : null));
export const removeFeedback = (ids: string[]) => changeFeedback((all) => all.filter((m) => !ids.includes(m.id)));

// ---- photos added in the admin

/** The first bytes tell what a file really is, whatever its name says. */
function photoType(data: Uint8Array): 'jpg' | 'webp' | null {
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return 'jpg';
  return text(data.subarray(0, 4)) === 'RIFF' && text(data.subarray(8, 12)) === 'WEBP' ? 'webp' : null;
}

/** Keeps a photo and returns its address, or null when it is not a JPEG or WebP photo. */
export async function addPhoto(data: Uint8Array<ArrayBuffer>): Promise<string | null> {
  const type = photoType(data);
  if (!type) return null;
  const name = `${newId()}.${type}`;
  await (await box('uploads')).write(name, data, 'new');
  return '/uploads/' + name;
}

export async function readPhoto(name: string): Promise<{ data: Uint8Array<ArrayBuffer>; type: string } | null> {
  if (!/^[\w-]+\.(jpg|webp)$/.test(name)) return null;
  const found = await (await box('uploads')).read(name);
  return found && { data: found.data, type: name.endsWith('.webp') ? 'image/webp' : 'image/jpeg' };
}
