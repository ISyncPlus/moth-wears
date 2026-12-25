'use client';

import { count } from '@/lib/bag';
import { bag, sheet } from '@/lib/state';
import { icons } from './icons';
import css from './BagButton.module.css';

/** Opens your bag. The moth flies to whichever of these is on the screen. */
export function BagButton({ className }: { className: string }) {
  const things = count(bag.use());
  const label = things ? `Your bag, ${things} ${things === 1 ? 'thing' : 'things'}` : 'Your bag, empty';
  return (
    <button type="button" data-bag className={`${css.bag} ${className}`} aria-label={label} title={label} aria-haspopup="dialog" onClick={() => sheet.set('bag')}>
      {icons.bag}
      {things > 0 && <span key={things} className={css.count} aria-hidden="true">{things}</span>}
    </button>
  );
}
