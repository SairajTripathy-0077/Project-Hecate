import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: process.env.SITE_URL + '/' }, { url: process.env.SITE_URL + '/privacy' }];
}
