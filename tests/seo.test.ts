import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clean, merge, ORIGINAL, problem, type Content } from '../lib/content.ts';
import { countChanges, setAt } from '../lib/draft.ts';
import { headOf, homeData, pageData, sitemapOf } from '../lib/seo.ts';
import { buildSite } from '../lib/view.ts';

process.env.SITE_URL = 'https://www.example.in';
const site = buildSite(ORIGINAL);
const page = (id: string) => ORIGINAL.pages.find((p) => p.id === id)!;
const off = (...ids: string[]): Content => ({ ...ORIGINAL, sessions: ORIGINAL.sessions.map((s) => (ids.includes(s.id) ? { ...s, on: false } : s)) });

test('every service page has all its texts and leads to sessions that exist', () => {
  for (const p of ORIGINAL.pages) {
    assert.match(p.id, /^[a-z0-9-]+$/);
    assert.ok(p.name && p.title && p.hindi && p.about && p.asks, p.id);
    assert.ok(p.text.length <= 165, `${p.id}: ${p.text.length} letters are too many for Google`);
    assert.equal(site.sessionsOf(p).length, p.with.split(' ').length, p.id);
  }
  // everything on offer has a page, only the 18+ session does not
  const shown = ORIGINAL.pages.flatMap((p) => p.with.split(' '));
  assert.deepEqual(ORIGINAL.sessions.filter((s) => !shown.includes(s.id)).map((s) => s.id), ['sexual']);
});

test('a page goes when its sessions are all switched off, and leaves the sitemap too', () => {
  const ids = (c: Content) => buildSite(c).pages.map((p) => p.id);
  assert.ok(!ids(off('twin')).includes('twin-flame-reading'));
  assert.ok(ids(off('healing')).includes('energy-healing')); // the other healing session is still there
  assert.ok(!sitemapOf(buildSite(off('twin'))).some((x) => x.url.endsWith('/twin-flame-reading')));
  assert.equal(sitemapOf(site).length, ORIGINAL.pages.length + 2);
});

test('two pages can not have the same address, and none can take the address of the admin', () => {
  assert.notEqual(problem(setAt(ORIGINAL, 'pages.0.id', 'kundali-reading')), '');
  assert.notEqual(problem(setAt(ORIGINAL, 'pages.0.id', 'admin')), '');
  assert.notEqual(problem(setAt(ORIGINAL, 'pages.0.id', '')), '');
  assert.equal(problem(setAt(ORIGINAL, 'pages.0.id', 'love-reading')), '');
});

test('search engines get full addresses and the prices of today', () => {
  const data = JSON.stringify(pageData(buildSite(setAt(ORIGINAL, `sessions.${ORIGINAL.sessions.findIndex((s) => s.id === 'twin')}.inr`, 1234)), page('twin-flame-reading')));
  assert.ok(data.includes('"price":1234,"priceCurrency":"INR","url":"https://www.example.in/twin-flame-reading"'));
  assert.equal(headOf(site, '/kundali-reading', 'T', 'D').alternates!.canonical, '/kundali-reading');
  assert.ok(JSON.stringify(homeData(site)).includes(ORIGINAL.questions.items[0].q));
  const hidden = { ...ORIGINAL, order: ORIGINAL.order.map((o) => (o.id === 'questions' ? { ...o, on: false } : o)) };
  assert.ok(!JSON.stringify(homeData(buildSite(hidden))).includes('FAQPage')); // only what visitors can see
});

test('an emptied button gets its first words back, other texts may stay empty', () => {
  assert.equal(clean('words', { ...ORIGINAL.words, now: '  ' }).now, ORIGINAL.words.now);
  assert.equal(clean('form', { ...ORIGINAL.form, button: '' }).button, ORIGINAL.form.button);
  assert.equal(clean('book', { ...ORIGINAL.book, text: '' }).text, '');
  assert.equal(clean('words', { ...ORIGINAL.words, chat: 'Chat with me' }).chat, 'Chat with me');
});

test('new words and pages also reach a website that was saved before they existed', () => {
  const now = merge({ book: { now: { ...ORIGINAL.book, title: 'Mine' }, at: 1 } });
  assert.equal(now.book.title, 'Mine');
  assert.deepEqual([now.form, now.words, now.seo, now.pages], [ORIGINAL.form, ORIGINAL.words, ORIGINAL.seo, ORIGINAL.pages]);
});

test('changes to service pages are counted page by page', () => {
  const c = setAt(setAt(ORIGINAL, 'pages.0.title', 'A'), 'pages.0.text', 'B');
  assert.equal(countChanges(c, ORIGINAL), 1);
  assert.equal(countChanges({ ...ORIGINAL, pages: ORIGINAL.pages.slice(1) }, ORIGINAL), 1);
});
