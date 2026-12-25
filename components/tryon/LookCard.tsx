'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { add, inStock } from '@/lib/bag';
import { flyToBag } from '@/lib/flight';
import { colourPicked, pieces, type Look } from '@/lib/look';
import { money } from '@/lib/money';
import { tryOn } from '@/lib/places';
import { oneSize, picture } from '@/lib/products';
import { bag, news } from '@/lib/state';
import css from './LookCard.module.css';

/** Everything he has on, in one go. */
export function LookCard({ wearing, sizes }: { wearing: Look; sizes: Record<string, string> }) {
  const things = pieces(wearing);
  const buyable = things.filter(product => inStock(product, sizes[product.slug]));
  const total = buyable.reduce((sum, { price }) => sum + price, 0);

  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!added) return;
    const done = setTimeout(() => setAdded(false), 1800);
    return () => clearTimeout(done);
  }, [added]);

  return (
    <section className={`${css.look} glass dusk`} aria-label="Everything he has on">
      <ul className={css.things}>
        {things.map(product => {
          const colour = colourPicked(wearing, product);
          const size = sizes[product.slug];
          return (
            <li key={product.slug}>
              <Link href={tryOn(product.slug)} className={css.thing} title={`${product.name}, ${colour.name}`} aria-label={`${product.name}, ${colour.name}, ${size === oneSize ? 'one size' : `size ${size}`}, ${money(product.price)}`}>
                <img src={picture(product, colour.id)} alt="" draggable={false} />
                {size !== oneSize && <span className={css.size} data-out={!inStock(product, size) || undefined}>{size}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
      <p className={css.total}><span>{buyable.length === things.length ? 'The whole look' : `${buyable.length} of ${things.length} in stock`}</span><strong>{money(total)}</strong></p>
      <button
        type="button" className={`button ${css.add}`} disabled={!buyable.length}
        onClick={e => {
          bag.set(lines => buyable.reduceRight((all, product) => add(all, { slug: product.slug, colour: colourPicked(wearing, product).id, size: sizes[product.slug], quantity: 1 }), lines));
          news.set(`${buyable.length} things are in your bag.`);
          flyToBag(e.currentTarget);
          setAdded(true);
        }}
      >{added ? 'It’s in your bag' : 'Add it all'}</button>
    </section>
  );
}
