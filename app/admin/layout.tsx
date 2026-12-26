import '@/components/admin/admin.css';
import type { Metadata } from 'next';
import { ArtSheet } from '@/components/site/Art';

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}<ArtSheet /></>;
}
