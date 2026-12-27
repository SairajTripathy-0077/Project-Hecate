'use server';
import { checkForm } from '@/lib/booking';
import { brake } from '@/lib/brake';
import { addBooking } from '@/lib/site-data';

const tooMany = brake(6);

/** Keeps a booking request for the admin. Anyone can call this, so it only ever adds. */
export async function sendBooking(input: unknown): Promise<void> {
  const form = checkForm(input);
  if (!form || (await tooMany())) return;
  await addBooking(form);
}
