import { test } from 'node:test';
import assert from 'node:assert/strict';
import { goodTicket, makeTicket, sameText, TICKET_DAYS } from '../lib/ticket.ts';

const now = Date.UTC(2027, 0, 1), day = 86_400_000;

test('a sign-in works until its last day, and only with the same password', () => {
  const ticket = makeTicket('moon and stars', now);
  assert.ok(goodTicket(ticket, 'moon and stars', now));
  assert.ok(goodTicket(ticket, 'moon and stars', now + (TICKET_DAYS - 1) * day));
  assert.ok(!goodTicket(ticket, 'moon and stars', now + TICKET_DAYS * day));
  assert.ok(!goodTicket(ticket, 'a new password', now));
});

test('a sign-in that was changed or made up is refused', () => {
  const [until, signed] = makeTicket('moon and stars', now).split('.');
  assert.ok(!goodTicket(`${Number(until) + day}.${signed}`, 'moon and stars', now));
  for (const bad of ['', '.', until, until + '.', 'Infinity.' + signed, 'x.' + signed]) assert.ok(!goodTicket(bad, 'moon and stars', now), bad);
  assert.ok(!goodTicket(makeTicket('', now), '', now), 'no password set');
});

test('passwords are compared letter by letter', () => {
  assert.ok(sameText('Moon 1', 'Moon 1'));
  assert.ok(!sameText('Moon 1', 'moon 1'));
  assert.ok(!sameText('', 'moon 1'));
});
