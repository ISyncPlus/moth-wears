import { find, tabs, type Room, type Tab } from './products.ts';
import { store } from './store.ts';
import type { View } from './camera.ts';

/** The web address decides what the shop shows, so links, Back and Refresh all work. */
export const tryOn = (slug: string) => `/try/${slug}`;

/** The product an address points to. The front door shows whatever he has on his top half. */
export const productAt = (path: string) => (path.startsWith('/try/') ? find(path.slice(5)) : undefined);

/** Is this address in the fitting room? */
export const inFittingRoom = (path: string) => path === '/' || path === '/look' || productAt(path) !== undefined;

export const viewAt = (path: string): View => (path === '/look' ? 'look' : productAt(path)?.slot ?? 'top');
export const tabAt = (path: string): Tab | null => (path === '/look' ? null : path === '/' ? 'tops' : productAt(path)?.tab ?? null);

const pages: Record<string, Room> = { '/wardrobe': 'living', '/about': 'home', '/sizes': 'study', '/privacy': 'study', '/delivery': 'porch', '/contact': 'hall', '/checkout': 'hall' };

/** The room behind each page. */
export function roomAt(path: string): Room {
  const tab = tabAt(path);
  if (tab) return tabs.find(({ id }) => id === tab)!.room;
  if (inFittingRoom(path)) return 'living';
  return pages[Object.keys(pages).find(start => path.startsWith(start)) ?? ''] ?? 'moth'; // the moth got to that page
}

export const links = [
  { href: '/', name: 'Fitting room' },
  { href: '/wardrobe', name: 'Everything we sell' },
  { href: '/about', name: `About ${store.name}` },
  { href: '/sizes', name: 'Size guide' },
  { href: '/delivery', name: 'Delivery and returns' },
  { href: '/contact', name: 'Contact' },
  { href: '/privacy', name: 'Privacy' },
] as const;
