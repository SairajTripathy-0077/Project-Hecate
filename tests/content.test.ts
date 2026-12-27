import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CARDS, clean, link, merge, ORIGINAL, problem, type Content, type Saved, type Session } from '../lib/content.ts';
import { changeYear, countChanges, getAt, setAt } from '../lib/draft.ts';
import { buildSite, layout, money, withNumbers } from '../lib/view.ts';
import { checkForm, replyLink, when, whenInIndia, whatsappMessage, type Booking, type BookingForm } from '../lib/booking.ts';

const saved = (parts: Partial<Content>): Saved => Object.fromEntries(Object.entries(parts).map(([k, now]) => [k, { now, at: 1 }]));

test('the original content already has the right shape', () => {
  assert.deepEqual(merge({}), ORIGINAL);
  assert.equal(problem(ORIGINAL), '');
});

test('prices are written in the Indian way, and an empty price says so', () => {
  assert.equal(money({ inr: 111111, usd: 1200 }, ORIGINAL), '₹1,11,111 / $1,200');
  assert.equal(money({ inr: 999, usd: '' }, ORIGINAL), '₹999');
  assert.equal(money({ inr: '', usd: '' }, ORIGINAL), 'Price on WhatsApp');
});

test('a session that is switched off leaves every part of the page', () => {
  const site = buildSite({ ...ORIGINAL, sessions: ORIGINAL.sessions.map((s) => (s.id === 't2' ? { ...s, on: false } : s)) });
  assert.ok(!site.tarot.some((s) => s.id === 't2'));
  assert.ok(!site.asks.some((a) => a.session.id === 't2'));
  assert.ok(!site.groups.some((g) => g.items.some((s) => s.id === 't2')));
  assert.equal(site.lowest, '₹2,555 / $80');
});

test('every picture of the original content is in the public folder', () => {
  const missing = (paths: string[]) => paths.filter((p) => !existsSync(new URL('../public' + p, import.meta.url)));
  assert.deepEqual(missing(JSON.stringify(ORIGINAL).match(/\/photos\/[\w.-]+/g)!), []);
  assert.deepEqual(missing(CARDS.map(([name]) => `/cards/${name}.svg`)), []);
  assert.deepEqual(ORIGINAL.sessions.filter((s) => !CARDS.some(([name]) => name === s.art)), []);
});

test('every quick question leads to a session', () => {
  assert.equal(buildSite(ORIGINAL).asks.length, ORIGINAL.need.items.length);
});

test('counselling has its own section, and joins the list of all sessions when that section is off', () => {
  const site = buildSite(ORIGINAL);
  assert.deepEqual(site.care.map((s) => s.name + ', ' + s.price), [
    'Counselling for Anxiety and Depression, ₹5,555 / $100', 'Relationship Counselling, ₹6,666 / $150', 'Self-Love and Care Classes, ₹4,444 / $85',
  ]);
  assert.ok(!site.others.some((s) => s.group === 'care'));
  const off = buildSite({ ...ORIGINAL, order: ORIGINAL.order.map((o) => (o.id === 'care' ? { ...o, on: false } : o)) });
  assert.deepEqual(off.others.filter((s) => s.group === 'care').map((s) => s.id), ['anxiety', 'relation', 'selflove']);
  for (const s of [site, off]) assert.equal(s.groups.find((g) => g.id === 'care')!.items.length, 3); // the booking form always has them
});

test('a number in the note about help can be pressed, and no word gets lost', () => {
  const numbers = (text: string) => withNumbers(text).filter((_, i) => i % 2);
  const text = 'Open 24/7 for 18+: 14416 or 1-800-891-4416.';
  assert.deepEqual(numbers(text), ['14416', '1-800-891-4416']);
  assert.equal(withNumbers(text).join(''), text);
  assert.deepEqual(numbers(ORIGINAL.care.note), ['14416']);
});

test('light sections take turns, and a curve leads into each rose block', () => {
  const places = layout(ORIGINAL.order);
  assert.deepEqual(places.filter((p) => p.curve).map((p) => p.id), ['year', 'akashic', 'moon', 'book']);
  assert.equal(places.find((p) => p.id === 'tarot')!.bg, '#FDEFF4');
  assert.equal(places.find((p) => p.id === 'svc')!.bg, '#FFFFFF');
});

test('saved parts are laid over the original, the rest stays', () => {
  const now = merge(saved({ hero: { ...ORIGINAL.hero, title: 'New title' } }));
  assert.equal(now.hero.title, 'New title');
  assert.deepEqual(now.sessions, ORIGINAL.sessions);
});

test('something added to the code later also reaches content that was saved before it', () => {
  const { birth: _, ...old } = ORIGINAL.sessions[0]; // a session saved before "birth" existed
  assert.equal(merge(saved({ sessions: [old as Session] })).sessions[0].birth, false);
  const order = ORIGINAL.order.filter((o) => o.id !== 'pets').reverse(); // an order saved before "pets" existed
  const ids = merge(saved({ order })).order.map((o) => o.id);
  assert.equal(ids.length, ORIGINAL.order.length);
  assert.equal(ids.indexOf('pets'), ids.indexOf('watch') + 1);
  const { photo4, ...pets } = ORIGINAL.pets; // saved when there were three photos
  assert.deepEqual(merge(saved({ pets: pets as Content['pets'] })).pets.photo4, photo4);
  const { reels, ...watch } = ORIGINAL.watch; // saved when there were only YouTube videos
  assert.deepEqual(merge(saved({ watch: watch as Content['watch'] })).watch.reels, reels);
});

test('a section saved without its photo gets the original photo back', () => {
  assert.equal(clean('moon', { ...ORIGINAL.moon, photo: { src: '', alt: '', y: 50 } }).photo.src, ORIGINAL.moon.photo.src);
  assert.equal(clean('moon', { ...ORIGINAL.moon, photo: { src: '/uploads/a-1.webp', alt: '', y: 30 } }).photo.src, '/uploads/a-1.webp');
});

test('values that do not belong are not saved', () => {
  const hero = clean('hero', { ...ORIGINAL.hero, title: 7, extra: 'x', photo: { src: 'https://evil.example/a.jpg', alt: 'a', y: 900 } });
  assert.equal(hero.title, ORIGINAL.hero.title);
  assert.ok(!('extra' in hero));
  assert.equal(hero.photo.src, ORIGINAL.hero.photo.src);
  assert.equal(hero.photo.y, 100);
  assert.equal(clean('sessions', [{ ...ORIGINAL.sessions[0], inr: '<b>', usd: -5 }])[0].inr, '');
  assert.deepEqual(clean('order', 'nonsense'), ORIGINAL.order);
});

test('only real https links are kept', () => {
  assert.equal(link('javascript:alert(1)'), '');
  assert.equal(link('data:text/html,x'), '');
  assert.equal(link('hello'), '');
  assert.equal(link('www.youtube.com/watch?v=1'), 'https://www.youtube.com/watch?v=1');
  assert.equal(link('https://www.instagram.com/reel/AbC1/?igsh=someone'), 'https://www.instagram.com/reel/AbC1/'); // without the code of the person who copied it
  assert.equal(link('http://instagram.com/a'), 'https://instagram.com/a');
});

test('the booking form can never be switched off, and the WhatsApp number must be complete', () => {
  assert.equal(merge(saved({ order: ORIGINAL.order.map((o) => ({ ...o, on: false })) })).order.find((o) => o.id === 'book')!.on, true);
  assert.notEqual(problem({ ...ORIGINAL, contact: { ...ORIGINAL.contact, whatsapp: '8595799705' } }), '');
});

test('a new year replaces the old one in words, but not in links', () => {
  const c = changeYear({ ...ORIGINAL, watch: { ...ORIGINAL.watch, items: [{ ...ORIGINAL.watch.items[0], url: 'https://youtu.be/2027', t: 'Your 2027' }] } }, '2027', '2028');
  assert.equal(c.year.year, '2028');
  assert.equal(c.watch.items[0].t, 'Your 2028');
  assert.equal(c.watch.items[0].url, 'https://youtu.be/2027');
  assert.ok(!JSON.stringify(c.year).includes('2027'));
});

test('changes are counted box by box and session by session', () => {
  let c = setAt(ORIGINAL, 'hero.title', 'A');
  c = setAt(c, 'hero.by', 'B');
  c = setAt(c, 'sessions.0.inr', 1);
  c = setAt(c, 'sessions.0.usd', 2);
  assert.equal(getAt(c, 'sessions.0.usd'), 2);
  assert.equal(countChanges(c, ORIGINAL), 3);
  assert.equal(ORIGINAL.hero.title, 'High Priestess'); // the original is never changed in place
});

const form: BookingForm = { session: 't30', name: 'Asha Rao', phone: '98765 43210', birth: '', date: '2027-01-02', time: '00:05', zone: 'Asia/Kolkata', lang: 'Hindi', note: '', website: '' };

test('dates are easy to read, and visitors abroad get their place added', () => {
  assert.equal(when(form), 'Sat 2 Jan 2027, 12:05 am');
  assert.equal(when({ ...form, time: '18:30', zone: 'America/New_York' }), 'Sat 2 Jan 2027, 6:30 pm (New York time)');
  assert.equal(when({ ...form, time: '' }), 'Sat 2 Jan 2027');
  assert.equal(when({ ...form, date: 'x' }), '');
});

test('visitors abroad also see the time in India', () => {
  assert.equal(whenInIndia(form), '');
  assert.equal(whenInIndia({ date: '2027-01-02', time: '18:30', zone: 'America/New_York' }), 'Sun 3 Jan 2027, 5:00 am'); // winter
  assert.equal(whenInIndia({ date: '2027-07-02', time: '18:30', zone: 'America/New_York' }), 'Sat 3 Jul 2027, 4:00 am'); // summer time
  assert.equal(whenInIndia({ date: '2027-01-02', time: '09:00', zone: 'Australia/Sydney' }), 'Sat 2 Jan 2027, 3:30 am');
  assert.equal(whenInIndia({ date: '2027-03-14', time: '03:30', zone: 'America/New_York' }), 'Sun 14 Mar 2027, 1:00 pm'); // the night the clocks change
  assert.equal(whenInIndia({ ...form, zone: 'Moon/Base' }), '');
});

test('the WhatsApp message leaves out what was not filled in', () => {
  const text = whatsappMessage('Namaste', form, 'Tarot, 30 minutes', '₹6,666 / $130');
  assert.ok(text.includes('Session: Tarot, 30 minutes (₹6,666 / $130)'));
  assert.ok(!text.includes('Birth details') && !text.includes('My question'));
  assert.ok(replyLink({ ...form, id: '1', session: 'Healing', price: '', status: 'New' } as Booking).startsWith('https://wa.me/919876543210?text=Namaste%20Asha%2C'));
});

test('the server keeps only good booking forms', () => {
  assert.ok(checkForm(form));
  assert.equal(checkForm({ ...form, website: 'spam' }), null);
  assert.equal(checkForm({ ...form, phone: '12' }), null);
  assert.equal(checkForm({ ...form, date: 'tomorrow' }), null);
  assert.equal(checkForm('nonsense'), null);
  assert.equal(checkForm({ ...form, note: 'x'.repeat(9000), zone: '<b>' })!.note.length, 1500);
  assert.equal(checkForm({ ...form, zone: '<b>' })!.zone, '');
});
