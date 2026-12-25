import type { NextConfig } from 'next';

const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  turbopack: { root: import.meta.dirname }, // this folder is the whole project, whatever sits above it
  // on the live site, browsers keep the pictures for a week, so a second visit doesn't fetch them again
  headers: async () =>
    process.env.NODE_ENV === 'production'
      ? [{ source: '/look/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }] }]
      : [],
};

export default config;
