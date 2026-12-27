import type { NextConfig } from 'next';

// The address search engines and shared links get. It must be the main domain in Vercel, the one the others lead to.
const ADDRESS = 'https://www.thehighpriestess.in';

const config: NextConfig = {
  env: { SITE_URL: process.env.VERCEL ? ADDRESS : 'http://localhost:3000' },
  // photos from the admin arrive through a server action
  experimental: { serverActions: { bodySizeLimit: '3mb' } },
  // lets you open the practice website on your phone, over the same Wi-Fi
  allowedDevOrigins: ['192.168.*.*', '10.*.*.*', '172.*.*.*'],
  poweredByHeader: false,
  devIndicators: false, // it would cover the buttons at the bottom of the admin
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ],
    },
    // The photos and card pictures that come with the project. To replace one, use a new file name.
    { source: '/:folder(photos|cards)/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] },
  ],
};
export default config;
