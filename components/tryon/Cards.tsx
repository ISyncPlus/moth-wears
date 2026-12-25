import type { Ref } from 'react';
import { cardsFor } from '@/lib/arc';
import { colourPicked, type Look } from '@/lib/look';
import { money } from '@/lib/money';
import { picture, type Product } from '@/lib/products';
import css from './Cards.module.css';

/** The clothes on their curve. lib/rack.ts moves them. */
export function Cards({ ref, items, wearing, still }: { ref: Ref<HTMLElement>; items: readonly Product[]; wearing: Look; still: boolean }) {
  return (
    <section ref={ref} className={css.stage} data-stage={still ? undefined : ''} aria-label="The rack. Use the left and right arrow keys to turn it.">
      <div className={css.arc} aria-hidden="true">
        {Array.from({ length: cardsFor(items.length) }, (_, i) => {
          const product = items[i % items.length];
          return (
            <div key={`${product.slug} ${i}`} className={`${css.card} glass`} data-card>
              <img className={css.garment} src={picture(product, colourPicked(wearing, product).id)} alt="" draggable={false} />
              <div className={css.name}>{product.name}</div>
              <div className={css.price}>{money(product.price)}</div>
              <div className={css.sheen} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
