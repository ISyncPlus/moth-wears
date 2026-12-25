'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { inFittingRoom } from '@/lib/places';
import { sheet, type SheetName } from '@/lib/state';
import { BagButton } from './BagButton';
import { icons } from './icons';
import css from './Rail.module.css';

/** The icons down the left. Phones have them in the bar at the top and in the menu. */
export function Rail() {
  const path = usePathname();
  const trying = inFittingRoom(path);
  const open = (name: SheetName, label: string, icon: React.ReactNode) => (
    <button type="button" className={css.button} aria-label={label} title={label} aria-haspopup="dialog" onClick={() => sheet.set(name)}>{icon}</button>
  );

  return (
    <nav className={`${css.rail} milk`} aria-label="Shop">
      <Link href="/" className={`${css.button} ${css.wide}`} aria-label="Fitting room" title="Fitting room" aria-current={trying ? 'page' : undefined}>{icons.tee}</Link>
      <Link href="/wardrobe" className={`${css.button} ${css.wide}`} aria-label="Everything we sell" title="Everything we sell" aria-current={path === '/wardrobe' ? 'page' : undefined}>{icons.hanger}</Link>
      <BagButton className={css.button} />
      {open('fitting', 'Book a fitting', icons.calendar)}
      {open('fit', 'Your fit', icons.profile)}
    </nav>
  );
}
