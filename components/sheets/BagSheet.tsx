'use client';

import Link from 'next/link';
import { change, count, lineKey, subtotal } from '@/lib/bag';
import { pick, wear } from '@/lib/look';
import { money } from '@/lib/money';
import { tryOn } from '@/lib/places';
import { colourOf, find, oneSize, picture } from '@/lib/products';
import { bag, look, news } from '@/lib/state';
import { store } from '@/lib/store';
import { MothShape } from '../house/Logo';
import { Quantity } from './Quantity';
import { closeSheet, Sheet } from './Sheet';
import css from './BagSheet.module.css';

export function BagSheet() {
  const lines = bag.use();
  const sum = subtotal(lines);
  const short = store.freeDeliveryFrom - sum;

  return (
    <Sheet name="bag" title="Your bag" foot={lines.length > 0 && (
      <>
        <p className={css.sum}><span>{count(lines)} {count(lines) === 1 ? 'thing' : 'things'}</span><strong>{money(sum)}</strong></p>
        {Number.isFinite(short) && <p className={css.delivery}>{short > 0 ? `Another ${money(short)} and delivery is free.` : 'Delivery is free on this one.'}</p>}
        <Link href="/checkout" className={`button ${css.checkout}`} onClick={closeSheet}>Check out</Link>
      </>
    )}>
      {lines.length ? (
        <ul className={css.lines}>
          {lines.map(line => {
            const product = find(line.slug)!;
            const colour = colourOf(product, line.colour);
            return (
              <li key={lineKey(line)} className={css.line}>
                <Link
                  href={tryOn(product.slug)} className={css.thumb} aria-label={`See the ${product.name} on him`}
                  onClick={() => { look.set(now => wear(pick(now, product, { colour: colour.id, size: line.size }), product)); closeSheet(); }}
                >
                  <img src={picture(product, colour.id)} alt="" />
                </Link>
                <div className={css.what}>
                  <strong>{product.name}</strong>
                  <span>{colour.name}{line.size !== oneSize && `, ${line.size}`}</span>
                  <Quantity line={line} />
                </div>
                <div className={css.end}>
                  <strong>{money(product.price * line.quantity)}</strong>
                  <button
                    type="button" className="link" aria-label={`Remove the ${product.name}`}
                    onClick={() => { bag.set(all => change(all, line, 0)); news.set(`${product.name} is out of your bag.`); }}
                  >Remove</button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className={css.empty}>
          <MothShape className={css.moth} />
          <p>Nothing in here but a moth.</p>
          <Link href="/wardrobe" className="button" onClick={closeSheet}>See everything we sell</Link>
        </div>
      )}
    </Sheet>
  );
}
