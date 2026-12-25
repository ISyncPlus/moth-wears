import type { Ref } from 'react';
import { CARDS } from '@/lib/arc';
import { items } from '@/lib/store';
import css from './Cards.module.css';

/** The garments on their curve. lib/rack.ts moves them. */
export function Cards({ ref }: { ref: Ref<HTMLElement> }) {
  return (
    <section ref={ref} className={css.stage} data-stage aria-label="Garments. Use the left and right arrow keys to change.">
      <div className={css.arc} aria-hidden="true">
        {Array.from({ length: CARDS }, (_, i) => {
          const item = items[i % items.length];
          return (
            <div key={i} className={`${css.card} glass`} data-card={i}>
              <div className={css.garment} style={{ backgroundPosition: `${item.garment[0]}% ${item.garment[1]}%` }} />
              <div className={css.name}>{item.name}</div>
              <div className={css.price}>${item.price}</div>
              <div className={css.sheen} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
