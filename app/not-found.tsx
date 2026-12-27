import { connection } from 'next/server';
import { Plain } from '@/components/site/Plain';
import { contentForVisitors } from '@/lib/site-data';
import { buildSite } from '@/lib/view';

export default async function NotFound() {
  await connection();
  const site = buildSite(await contentForVisitors()), { words } = site.c;
  return (
    <Plain site={site} title={words.lostTitle}>
      <p>{words.lostText}</p>
      <p><a className="btn" href="/">{words.lostButton}</a></p>
    </Plain>
  );
}
