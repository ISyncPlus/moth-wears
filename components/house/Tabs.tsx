'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { lastIn } from '@/lib/look';
import { calm } from '@/lib/motion';
import { inFittingRoom, tabAt, tryOn } from '@/lib/places';
import { tabs } from '@/lib/products';
import { look } from '@/lib/state';
import css from './Tabs.module.css';

/** The bar at the top. Each tab is a room; a white pill slides to the one you're in. */
export function Tabs() {
  const path = usePathname();
  const wearing = look.use();
  const active = tabAt(path);
  const bar = useRef<HTMLElement>(null);
  const pill = useRef<HTMLSpanElement>(null);

  // put the pill under the active tab, and keep it there when the text size changes
  useLayoutEffect(() => {
    const tab = bar.current!.querySelector<HTMLElement>('[aria-current]');
    const { style } = pill.current!;
    if (!tab) { style.opacity = '0'; return; }
    const fit = () => {
      style.opacity = '1';
      style.width = `${tab.offsetWidth}px`;
      style.transform = `translateX(${tab.offsetLeft}px)`;
    };
    fit();
    const sizes = new ResizeObserver(fit);
    sizes.observe(tab);
    // on a phone the bar scrolls: bring the tab into view without moving the page
    bar.current!.scrollTo({ left: tab.offsetLeft - (bar.current!.clientWidth - tab.offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' });
    return () => sizes.disconnect();
  }, [active]);

  // the pill starts in place; it only slides from the first change on
  useEffect(() => { requestAnimationFrame(() => pill.current?.setAttribute('data-ready', '')); }, []);

  return (
    <nav ref={bar} className={`${css.tabs} milk`} aria-label="Clothes" data-scrolls>
      <span ref={pill} className={css.pill} aria-hidden="true" />
      {tabs.map(({ id, name }) => {
        const href = tryOn(lastIn(wearing, id).slug);
        return (
          <Link
            key={id} href={href} className={css.tab} aria-current={id === active ? 'page' : undefined}
            onClick={e => {
              // already in the fitting room: change the address and let him walk to the next room, with no page to load
              if (!inFittingRoom(location.pathname) || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              if (id !== tabAt(location.pathname)) history.pushState(null, '', href);
            }}
          >{name}</Link>
        );
      })}
    </nav>
  );
}
