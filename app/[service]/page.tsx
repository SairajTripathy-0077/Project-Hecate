import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { SearchData } from '@/components/site/SearchData';
import { ServicePage } from '@/components/site/ServicePage';
import { headOf, pageData } from '@/lib/seo';
import { contentForVisitors } from '@/lib/site-data';
import { buildSite } from '@/lib/view';

/** The service pages, written in the admin. Any other address leads to "page not found". */
async function find({ params }: PageProps<'/[service]'>) {
  await connection();
  const { service } = await params;
  const site = buildSite(await contentForVisitors());
  const page = site.pages.find((p) => p.id === service);
  if (!page) notFound();
  return { site, page };
}

export async function generateMetadata(props: PageProps<'/[service]'>): Promise<Metadata> {
  const { site, page } = await find(props);
  return headOf(site, '/' + page.id, `${page.title} | ${site.c.site.short}`, page.text);
}

export default async function Service(props: PageProps<'/[service]'>) {
  const { site, page } = await find(props);
  return <><SearchData data={pageData(site, page)} /><ServicePage site={site} page={page} /></>;
}
