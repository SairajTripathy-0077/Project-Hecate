import 'server-only';
import { cookies } from 'next/headers';
import { inBlob } from './store';
import { goodTicket, makeTicket, sameText, TICKET_DAYS } from './ticket';

/** "npm run dev" on your own computer: the admin opens without signing in and changes only practice data. */
export const PRACTICE = process.env.NODE_ENV === 'development';

/** The one password of the admin. It is kept in the settings of the project on Vercel, never in the code: anyone can read the code. */
const password = () => process.env.ADMIN_PASSWORD ?? '';
const COOKIE = { name: 'ritashu-admin', path: '/admin' };

/**
 * admin    signed in
 * nobody   not signed in
 * closed   there is no password yet, or no storage on Vercel, so the admin stays shut
 */
export async function whoIsThere(): Promise<'admin' | 'nobody' | 'closed'> {
  if (PRACTICE) return 'admin';
  if (!password() || (process.env.VERCEL && !inBlob())) return 'closed';
  return goodTicket((await cookies()).get(COOKIE.name)?.value ?? '', password()) ? 'admin' : 'nobody';
}

/** False when the password is not right */
export async function letIn(typed: string): Promise<boolean> {
  if (!password() || !sameText(typed, password())) return false;
  (await cookies()).set({ ...COOKIE, value: makeTicket(password()), maxAge: TICKET_DAYS * 86_400, httpOnly: true, sameSite: 'lax', secure: true });
  return true;
}

export const letOut = async () => void (await cookies()).delete(COOKIE);
