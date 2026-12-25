import type { MetadataRoute } from 'next';
import { site } from '@/lib/store';

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: ['/checkout', '/api/'] }, sitemap: `${site}/sitemap.xml` };
}
