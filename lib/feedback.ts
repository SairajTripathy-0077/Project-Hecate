// Feedback a visitor writes on the website. It waits in the admin until it is added to the page or deleted.
import { reader } from './booking.ts';

export type Message = { id: string; name: string; words: string };

/** Checks a message that arrived on the server. Returns null when it should not be kept. */
export function checkFeedback(input: unknown): Omit<Message, 'id'> | null {
  const text = reader(input);
  const name = text('name', 60), words = text('words', 1000);
  return name && words && !text('website', 100) ? { name, words } : null;
}
