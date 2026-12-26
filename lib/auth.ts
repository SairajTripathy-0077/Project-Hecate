import 'server-only';
import { getUser } from '@netlify/identity';
import { onNetlify } from './store';

/** "npm run dev" on your own computer: the admin opens without signing in and changes only practice data. */
export const PRACTICE = process.env.NODE_ENV === 'development';

/**
 * admin    signed in, with the role "admin" in Netlify Identity
 * stranger signed in, but without that role
 * nobody   not signed in
 * closed   the website runs somewhere that has no sign-in, so the admin stays shut
 */
export async function whoIsThere(): Promise<'admin' | 'stranger' | 'nobody' | 'closed'> {
  if (PRACTICE) return 'admin';
  if (!onNetlify()) return 'closed';
  const user = await getUser();
  if (!user) return 'nobody';
  return user.roles?.includes('admin') ? 'admin' : 'stranger';
}
