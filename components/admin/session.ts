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

export async function signOut(): Promise<void> {
  const { logout } = await import('@netlify/identity');
  await logout().catch(() => {});
  location.href = '/admin';
}
