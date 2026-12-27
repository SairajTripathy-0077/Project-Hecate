import { test } from 'node:test';
import assert from 'node:assert/strict';
import { photoLink } from '../lib/photos.ts';

test('visitors get photos from Cloudinary, and practice mode shows its own', () => {
  const there = 'https://res.cloudinary.com/some-cloud/image/upload/fl_original/ritashu-website';
  assert.equal(photoLink('/photos/a-1.webp', 'some-cloud'), there + '/photos/a-1.webp');
  assert.equal(photoLink('/uploads/b_2.jpg', 'some-cloud'), there + '/uploads/b_2.jpg');
  assert.equal(photoLink('/photos/a-1.webp', ''), '/photos/a-1.webp');
  assert.equal(photoLink('/photos/a-1.webp'), '/photos/a-1.webp');
});
