'use client';

import Link from 'next/link';
import { add, inStock } from '@/lib/bag';
import { advise } from '@/lib/fit';
import { flyToBag } from '@/lib/flight';
import { colourPicked, type Look } from '@/lib/look';
import { money } from '@/lib/money';
import { oneSize, picture, type Product } from '@/lib/products';
import { bag, measurements, news } from '@/lib/state';
import { store } from '@/lib/store';
import { closeSheet, Sheet } from './Sheet';
import css from './DetailsSheet.module.css';

/** The label inside the collar. */
export function DetailsSheet({ product, wearing, size }: { product: Product; wearing: Look; size: string }) {
  const colour = colourPicked(wearing, product);
  const advice = advise(product, measurements.use());
  const facts = [
    ['Made of', product.fabric],
    ['Fit', product.fit],
    ['Care', product.care],
    ['Colors', product.colours.map(({ name }) => name).join(', ')],
    ['Sizes', product.sizes.filter(s => inStock(product, s)).join(', ') || 'Sold out'],
  ];
  return (
    <Sheet name="details" title={product.name} foot={
      <button type="button" className={`button ${css.add}`} disabled={!inStock(product, size)} onClick={e => {
        bag.set(lines => add(lines, { slug: product.slug, colour: colour.id, size, quantity: 1 }));
        news.set(`${product.name} is in your bag.`);
        flyToBag(e.currentTarget);
        closeSheet();
      }}>{inStock(product, size) ? `Add to bag: ${colour.name}${size === oneSize ? '' : `, ${size}`}` : `${size} is sold out`}</button>
    }>
      <div className={css.picture}>
        <img src={picture(product, colour.id)} alt={`${product.name} in ${colour.name}`} />
      </div>
      <p className={css.price}>{money(product.price)}</p>
      <p className={css.says}>{product.says}</p>
      {advice && <p className={css.advice}>{advice.edge ? `${advice.size} is the closest to your measurements. Come in for a fitting to be sure.` : `Your size in this: ${advice.size}.`}</p>}
      <dl className={css.facts}>
        {facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
      </dl>
      <p className={css.links}>
        <Link href="/sizes" className="link">Size guide</Link>
        <Link href="/delivery" className="link">Send it back within {store.returnDays} days</Link>
      </p>
    </Sheet>
  );
}
