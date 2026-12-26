'use server';
import { headers } from 'next/headers';
import { checkForm } from '@/lib/booking';
import { addBooking } from '@/lib/site-data';

// At most 6 requests in 10 minutes from one address. This is counted in memory, so it is a brake on spam, not a lock.
const recent = new Map<string, number[]>();

/** Keeps a booking request for the admin. Anyone can call this, so it only ever adds. */
export async function sendBooking(input: unknown): Promise<void> {
  const form = checkForm(input);
  if (!form) return;
  const head = await headers();
  const from = head.get('x-nf-client-connection-ip') ?? head.get('x-forwarded-for')?.split(',')[0] ?? '';
  const now = Date.now();
  const times = (recent.get(from) ?? []).filter((t) => now - t < 600_000);
  if (times.length >= 6) return;
  if (recent.size > 5000) recent.clear();
  recent.set(from, [...times, now]);
  await addBooking(form);
}
