import type { Metadata } from 'next';
import { connection } from 'next/server';
import { PrivacyPage } from '@/components/site/PrivacyPage';
import { headOf } from '@/lib/seo';
import { contentForVisitors } from '@/lib/site-data';
import { buildSite } from '@/lib/view';

async function read() {
  await connection();
  return buildSite(await contentForVisitors());
}

export async function generateMetadata(): Promise<Metadata> {
  const site = await read(), { privacy } = site.c;
  return headOf(site, '/privacy', `${privacy.title} | ${site.c.site.short}`, privacy.items[0]?.b ?? '');
}

export default async function Privacy() {
  return <PrivacyPage site={await read()} />;
}
