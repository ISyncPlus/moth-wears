import type { MetadataRoute } from 'next';
import { store } from '@/lib/store';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: store.name,
    short_name: store.short,
    description: store.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#87765f',
    theme_color: '#87765f',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
