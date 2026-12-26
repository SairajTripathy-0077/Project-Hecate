import type { NextConfig } from 'next';

const config: NextConfig = {
  // The address of the website. Netlify sets URL by itself while building, so there is nothing to fill in.
  env: { SITE_URL: process.env.URL ?? 'http://localhost:3000' },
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
  ],
};
export default config;
