import './base.css';
import '@/components/site/site.css';
import type { Metadata, Viewport } from 'next';
import { contentForVisitors } from '@/lib/site-data';
import { connection } from 'next/server';

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const { hero, seo } = await contentForVisitors();
  return {
    metadataBase: new URL(process.env.SITE_URL!),
    title: { default: seo.title, template: `%s | ${hero.title} ${hero.by}` },
    keywords: seo.keywords,
    formatDetection: { telephone: false },
    verification: { google: 'Iw3LQ6_ZqpRau2hoZuNPV-1oITC-osRrdNCfqcFlDYE' }, // shows Google Search Console who owns the website
  };
}

export const viewport: Viewport = { themeColor: '#8E1049' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN"><body>{children}</body></html>;
}
