import type { Metadata } from 'next';
import { connection } from 'next/server';
import { headOf, homeData } from '@/lib/seo';
import { contentForVisitors } from '@/lib/site-data';
import { buildSite } from '@/lib/view';
import { ArtSheet } from '@/components/site/Art';
import { SearchData } from '@/components/site/SearchData';
import { Site } from '@/components/site/Site';

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const site = buildSite(await contentForVisitors()), { seo } = site.c;
  return headOf(site, '/', seo.title, seo.text);
}

export default async function Home() {
  await connection(); // read at every visit, so a change in the admin shows at once
  const content = await contentForVisitors();
  return (
    <>
      <SearchData data={homeData(buildSite(content))} />
      <Site content={content} />
      <ArtSheet />
    </>
  );
}
