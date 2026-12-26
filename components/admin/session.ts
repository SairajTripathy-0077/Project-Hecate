/** Runs an admin action. If the sign-in has run out, it is renewed once and the action runs again. */
export async function withSession<T extends { ok: boolean; why?: string }>(work: () => Promise<T>): Promise<T> {
  const first = await work();
  if (first.ok || first.why !== 'signin') return first;
  const { refreshSession } = await import('@netlify/identity');
  return (await refreshSession().catch(() => null)) ? work() : first;
}

/** While the admin is open, Netlify's sign-in package keeps the sign-in fresh by itself. */
export async function keepSignedIn(): Promise<void> {
  const { getUser } = await import('@netlify/identity');
  await getUser();
}

/** The answer of the sign-in service, or undefined when it could not be reached */
export const statusOf = (e: any): number | undefined => e?.status ?? e?.cause?.status;

/** The email address of the person who is signed in, or nothing */
export async function myEmail(): Promise<string> {
  const { getUser } = await import('@netlify/identity');
  return (await getUser())?.email ?? '';
}

/**
 * A new password for the person who is signed in. The present one is checked first, so a phone that was left open
 * is not enough to take over the admin. Both go straight to Netlify Identity, never through this website.
 */
export async function changePassword(now: string, next: string): Promise<'changed' | 'wrong' | 'signin' | 'failed'> {
  try {
    const { login, updateUser } = await import('@netlify/identity');
    const email = await myEmail();
    if (!email) return 'signin';
    try {
      await login(email, now);
    } catch (e) {
      if ([400, 401].includes(statusOf(e) ?? 0)) return 'wrong';
      throw e;
    }
    await updateUser({ password: next });
    return 'changed';
  } catch {
    return 'failed';
  }
}

export async function signOut(): Promise<void> {
  const { logout } = await import('@netlify/identity');
  await logout().catch(() => {});
  location.href = '/admin';
}
