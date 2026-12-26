import './base.css';
import '@/components/site/site.css';
import type { Metadata, Viewport } from 'next';
import { contentForVisitors } from '@/lib/site-data';
import { connection } from 'next/server';

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const { hero } = await contentForVisitors();
  const name = `${hero.title} ${hero.by}`;
  return {
    metadataBase: new URL(process.env.SITE_URL!),
    title: { default: `${name} | Tarot, Akashic, Kundali and healing`, template: `%s | ${name}` },
    description: hero.text,
    openGraph: { type: 'website', siteName: name, locale: 'en_IN', url: '/' },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = { themeColor: '#8E1049' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN"><body>{children}</body></html>;
}
