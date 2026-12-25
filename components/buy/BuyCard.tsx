'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { calm, EASE } from '@/lib/motion';
import { firstSize, sizes, type Item } from '@/lib/store';
import { Roll } from './Roll';
import css from './BuyCard.module.css';

/** What he's wearing: picture, name, price, size and colour. */
export function BuyCard({ item }: { item: Item }) {
  const [size, setSize] = useState<string>(firstSize);
  const [colour, setColour] = useState(0);

  // a new garment starts on its first colour
  const [last, setLast] = useState(item);
  if (last !== item) {
    setLast(item);
    setColour(0);
  }

  const thumb = useRef<HTMLDivElement>(null);
  const seen = useRef(item);
  useLayoutEffect(() => {
    if (seen.current === item) return;
    seen.current = item;
    if (calm()) return;
    const arrive = thumb.current!.animate([{ transform: 'translateY(70%) scale(.8)' }, { transform: 'none' }], { duration: 650, easing: EASE });
    return () => arrive.cancel();
  }, [item]);

  return (
    <section className={`${css.buy} glass`} aria-label="On the model">
      <div className={css.thumb} aria-hidden="true">
        <div ref={thumb} className={css.garment} style={{ backgroundPosition: `${item.garment[0]}% ${item.garment[1]}%` }} />
      </div>

      <div className={css.info}>
        <Roll text={item.name} className={css.name} />
        <Roll text={`$${item.price}`} className={css.price} />
      </div>

      <div role="group" aria-label="Size">
        <div className={css.label} aria-hidden="true">Size</div>
        <div className={css.sizes}>
          {sizes.map(s => <button key={s} type="button" className={css.size} aria-pressed={s === size} onClick={() => setSize(s)}>{s}</button>)}
        </div>
      </div>

      <div className={css.colour} role="group" aria-label="Color">
        <Roll text={`Color · ${item.colours[colour][0]}`} className={css.label} />
        <div className={css.dots}>
          {item.colours.map(([name, hex], i) => (
            <button key={name} type="button" className={css.dot} style={{ background: hex }} aria-label={name} title={name} aria-pressed={i === colour} onClick={() => setColour(i)} />
          ))}
        </div>
      </div>
    </section>
  );
}
