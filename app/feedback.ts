'use server';
import { brake } from '@/lib/brake';
import { checkFeedback } from '@/lib/feedback';
import { addFeedback } from '@/lib/site-data';

const tooMany = brake(5);

/** Keeps a visitor's feedback for the admin. Anyone can call this, so it only ever adds. False when it was not kept. */
export async function sendFeedback(input: unknown): Promise<boolean> {
  const message = checkFeedback(input);
  if (!message || (await tooMany())) return false;
  return addFeedback(message);
}
