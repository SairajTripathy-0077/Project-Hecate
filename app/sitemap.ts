import type { MetadataRoute } from 'next';
import { connection } from 'next/server';
import { sitemapOf } from '@/lib/seo';
import { contentForVisitors } from '@/lib/site-data';
import { buildSite } from '@/lib/view';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection(); // read at every visit, so a page switched off in the admin leaves the list too
  return sitemapOf(buildSite(await contentForVisitors()));
}
