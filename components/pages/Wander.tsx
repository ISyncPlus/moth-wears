'use client';

import { useEffect } from 'react';
import type { Room } from '@/lib/products';
import { wander } from '@/lib/state';

/** As you scroll the wardrobe you walk through the house: the room behind changes with the clothes in front. */
export function Wander() {
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>('[data-room]');
    const watch = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) if (isIntersecting) wander.set((target as HTMLElement).dataset.room as Room);
    }, { rootMargin: '-55% 0px -45% 0px' }); // whichever one crosses a line just below the middle
    sections.forEach(section => watch.observe(section));
    return () => { watch.disconnect(); wander.set(null); };
  }, []);
  return null;
}
