'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { links } from '@/lib/places';
import { sheet } from '@/lib/state';
import { store } from '@/lib/store';
import { closeSheet, Sheet } from './Sheet';
import css from './MenuSheet.module.css';

export function MenuSheet() {
  const path = usePathname();
  return (
    <Sheet name="menu" title={store.name}>
      <p className={css.line}>{store.line}</p>
      <nav aria-label="All pages">
        <ul className={css.links}>
          {links.map(({ href, name }) => <li key={href}><Link href={href} aria-current={path === href ? 'page' : undefined} onClick={closeSheet}>{name}</Link></li>)}
          <li><button type="button" onClick={() => sheet.set('fitting')}>Book a fitting</button></li>
          <li><button type="button" onClick={() => sheet.set('fit')}>Your fit and saved looks</button></li>
        </ul>
      </nav>
    </Sheet>
  );
}
