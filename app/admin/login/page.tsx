import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { SignIn } from '@/components/admin/SignIn';
import { PRACTICE, whoIsThere } from '@/lib/auth';

/** Invitation and new-password links from Netlify's emails end up here (see components/EmailLinks.tsx). */
export default async function LoginPage() {
  await connection();
  if (PRACTICE) redirect('/admin');
  return <SignIn closed={(await whoIsThere()) === 'closed'} />;
}
