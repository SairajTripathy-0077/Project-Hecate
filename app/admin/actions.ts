'use server';
import { updateTag } from 'next/cache';
import type { Part, Stamps } from '@/lib/content';
import type { Booking, Status } from '@/lib/booking';
import { letIn, letOut, whoIsThere } from '@/lib/auth';
import { brake } from '@/lib/brake';
import { addPhoto, CONTENT_TAG, listBookings, removeBooking, saveParts, setBookingStatus, type SaveResult } from '@/lib/site-data';

const tooManyTries = brake(10);

/** Returns what went wrong, in words for the form */
export async function signIn(_: string, form: FormData): Promise<string> {
  if (await tooManyTries()) return 'Too many tries. Wait 10 minutes and try again.';
  return (await letIn(String(form.get('password') ?? ''))) ? '' : 'The password is not right.';
}

export async function signOut(): Promise<void> {
  await letOut();
}

// Anyone on the internet can call these functions, so each one checks who is asking before it does anything.
type SignIn = { ok: false; why: 'signin' };
const SIGN_IN: SignIn = { ok: false, why: 'signin' };
const isAdmin = async () => (await whoIsThere()) === 'admin';

export async function saveContent(changes: Partial<Record<Part, unknown>>, stamps: Stamps, force = false): Promise<SaveResult | SignIn> {
  if (!(await isAdmin())) return SIGN_IN;
  const result = await saveParts(changes, stamps, force === true);
  if (result.ok) updateTag(CONTENT_TAG); // the next visitor sees the change
  return result;
}

export async function uploadPhoto(form: FormData): Promise<{ ok: true; src: string } | SignIn | { ok: false; why: 'photo' }> {
  if (!(await isAdmin())) return SIGN_IN;
  const file = form.get('photo');
  if (!(file instanceof File) || file.size > 2_500_000) return { ok: false, why: 'photo' };
  const src = await addPhoto(new Uint8Array(await file.arrayBuffer()));
  return src ? { ok: true, src } : { ok: false, why: 'photo' };
}

export async function getBookings(after = ''): Promise<{ ok: true; bookings: Booking[]; more: boolean } | SignIn> {
  if (!(await isAdmin())) return SIGN_IN;
  return { ok: true, ...(await listBookings(String(after))) };
}

export async function changeBooking(id: string, status: Status): Promise<{ ok: true } | SignIn> {
  if (!(await isAdmin())) return SIGN_IN;
  await setBookingStatus(String(id), status);
  return { ok: true };
}

export async function deleteBooking(id: string): Promise<{ ok: true } | SignIn> {
  if (!(await isAdmin())) return SIGN_IN;
  await removeBooking(String(id));
  return { ok: true };
}
