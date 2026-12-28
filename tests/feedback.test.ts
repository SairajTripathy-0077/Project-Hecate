import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clean, ORIGINAL } from '../lib/content.ts';
import { checkFeedback } from '../lib/feedback.ts';

test('the server keeps only real feedback, with a name', () => {
  assert.deepEqual(checkFeedback({ name: ' Asha ', words: ' Thank you ', website: '' }), { name: 'Asha', words: 'Thank you' });
  assert.equal(checkFeedback({ name: '  ', words: 'Hello' }), null);
  assert.equal(checkFeedback({ name: 'Asha', words: '' }), null);
  assert.equal(checkFeedback({ name: 'Asha', words: 'Buy this', website: 'spam' }), null);
  assert.equal(checkFeedback('nonsense'), null);
  assert.equal(checkFeedback({ name: 'a'.repeat(900), words: 'b'.repeat(9000) })!.words.length, 1000);
});

test('feedback on the website remembers which visitor message it was, and old feedback still fits', () => {
  const id = '2026-12-27T17-20-23-313Z-a624636e';
  const items = [{ id, t: 'Asha', q: 'Thank you', g: '' }, { t: 'Old', q: 'Saved before the form', g: '' }];
  assert.deepEqual(clean('feedback', { ...ORIGINAL.feedback, items }).items.map((it) => it.id), [id, '']);
  assert.deepEqual(clean('feedback', ORIGINAL.feedback), ORIGINAL.feedback);
});
