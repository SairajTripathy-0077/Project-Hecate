import { connection } from 'next/server';
import { Admin } from '@/components/admin/Admin';
import { SignIn } from '@/components/admin/SignIn';
import { PRACTICE, whoIsThere } from '@/lib/auth';
import { contentForAdmin } from '@/lib/site-data';

export default async function AdminPage() {
  await connection();
  const who = await whoIsThere();
  if (who === 'nobody') return <SignIn />;
  if (who === 'stranger') return <SignIn message="This account cannot open the admin yet. In Netlify, give it the role “admin”, then sign in again." />;
  if (who === 'closed') return <SignIn closed />;
  const { content, stamps } = await contentForAdmin();
  return <Admin content={content} stamps={stamps} practice={PRACTICE} />;
}
