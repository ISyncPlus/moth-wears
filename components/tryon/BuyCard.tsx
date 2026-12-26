'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { add, inStock } from '@/lib/bag';
import { layersOf } from '@/lib/figure';
import { advise } from '@/lib/fit';
import { flyToBag } from '@/lib/flight';
import { colourPicked, outfitOf, pick, wear, type Look } from '@/lib/look';
import { money } from '@/lib/money';
import { calm, EASE } from '@/lib/motion';
import { ready } from '@/lib/pictures';
import { oneSize, picture, type Product } from '@/lib/products';
import { bag, look, measurements, news, sheet } from '@/lib/state';
import { Roll } from './Roll';
import css from './BuyCard.module.css';

/** What he's trying on: picture, name, price, sizes, colors, and the button that puts it in your bag. */
export function BuyCard({ product, wearing, size }: { product: Product; wearing: Look; size: string }) {
  const body = measurements.use();
  const colour = colourPicked(wearing, product);
  const advice = advise(product, body)?.size;
  const sold = !inStock(product, size);
  /** The photo of him in another colour or size, ready before you click. */
  const fetchAhead = (choice: { colour?: string; size?: string }) => {
    for (const { src } of layersOf(outfitOf(pick(wear(wearing, product), product, choice), product.slot, body))) ready(src);
  };

  const thumb = useRef<HTMLImageElement>(null);
  const seen = useRef(product);
  useLayoutEffect(() => {
    if (seen.current === product) return;
    seen.current = product;
    if (calm()) return;
    const arrive = thumb.current!.animate([{ transform: 'translateY(70%) scale(.8)' }, { transform: 'none' }], { duration: 650, easing: EASE });
    return () => arrive.cancel();
  }, [product]);

  // the button says so for a moment once something's in the bag
  const [added, setAdded] = useState(0);
  useEffect(() => {
    if (!added) return;
    const done = setTimeout(() => setAdded(0), 1800);
    return () => clearTimeout(done);
  }, [added]);
  const what = `${product.slug} ${colour.id} ${size}`;
  const [last, setLast] = useState(what);
  if (last !== what) { setLast(what); setAdded(0); }

  return (
    <section className={`${css.buy} glass dusk`} aria-label="On him now">
      <button type="button" className={css.about} aria-haspopup="dialog" aria-label={`${product.name}, ${money(product.price)}. Details`} onClick={() => sheet.set('details')}>
        <span className={css.thumb}>
          <img ref={thumb} src={picture(product, colour.id)} alt="" draggable={false} />
        </span>
        <span className={css.info}>
          <Roll text={product.name} className={css.name} />
          <Roll text={money(product.price)} className={css.price} />
        </span>
      </button>

      <div className={css.size} role="group" aria-label="Size">
        <div className={css.label} aria-hidden="true">Size</div>
        <div className={css.sizes}>
          {product.sizes[0] === oneSize ? <span className={css.one}>One size</span> : product.sizes.map(s => (
            <button
              key={s} type="button" className={css.chip} aria-pressed={s === size} disabled={!inStock(product, s)} data-yours={s === advice || undefined}
              title={!inStock(product, s) ? 'Sold out' : s === advice ? 'Your size' : undefined}
              onPointerEnter={() => fetchAhead({ size: s })} onFocus={() => fetchAhead({ size: s })}
              onClick={() => look.set(now => pick(now, product, { size: s }))}
            >{s}</button>
          ))}
        </div>
      </div>

      <div className={css.colour} role="group" aria-label="Color">
        <Roll text={`Color · ${colour.name}`} className={css.label} />
        <div className={css.dots}>
          {product.colours.map(({ id, name, dot }) => (
            <button
              key={id} type="button" className={css.dot} aria-label={name} title={name} aria-pressed={id === colour.id}
              onPointerEnter={() => fetchAhead({ colour: id })} onFocus={() => fetchAhead({ colour: id })}
              onClick={() => look.set(now => pick(now, product, { colour: id }))}
            ><span style={{ background: dot }} /></button>
          ))}
        </div>
      </div>

      <button
        type="button" className={`button ${css.add}`} disabled={sold}
        onClick={e => {
          bag.set(lines => add(lines, { slug: product.slug, colour: colour.id, size, quantity: 1 }));
          news.set(`${product.name}, ${colour.name}${size === oneSize ? '' : `, size ${size}`}, is in your bag.`);
          flyToBag(e.currentTarget);
          setAdded(n => n + 1);
        }}
      >{sold ? 'Sold out' : added ? 'It’s in your bag' : 'Add to bag'}</button>
    </section>
  );
}
