import type { MetadataRoute } from 'next';
import { tryOn } from '@/lib/places';
import { products } from '@/lib/products';
import { site } from '@/lib/store';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/wardrobe', '/about', '/sizes', '/delivery', '/contact', '/privacy'];
  return [...pages, ...products.map(({ slug }) => tryOn(slug))].map(path => ({ url: site + path }));
}
