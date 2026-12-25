'use client';

import { useEffect, useRef, useState } from 'react';
import { BuyCard } from './buy/BuyCard';
import { Cursor } from './cursor/Cursor';
import { Model } from './model/Model';
import { Arrows } from './nav/Arrows';
import { Rail } from './nav/Rail';
import { Tabs } from './nav/Tabs';
import { Cards } from './rack/Cards';
import { createRack, type Rack } from '@/lib/rack';
import { images, items, store } from '@/lib/store';
import css from './FittingRoom.module.css';

const pictures = {
  '--room': `url(${images.room})`,
  '--model': `url(${images.model})`,
  '--garments': `url(${images.garments})`,
  '--letters': store.name.length,
} as React.CSSProperties;

/** Resolves when the browser can draw the picture without a hitch. A missing picture doesn't hold up the page. */
const decoded = (src: string) => {
  const image = new Image();
  image.src = src;
  return image.decode().catch(() => {});
};

export function FittingRoom() {
  const stage = useRef<HTMLElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLHeadingElement>(null);
  const rack = useRef<Rack>(null);
  /** The garment on the model, or null until the first one goes on. */
  const [worn, setWorn] = useState<number | null>(null);

  useEffect(() => {
    const made = createRack({
      stage: stage.current!,
      cards: [...stage.current!.querySelectorAll<HTMLElement>('[data-card]')],
      room: room.current!,
      ghost: ghost.current!,
      letters: [...ghost.current!.querySelectorAll<HTMLElement>('span')],
    }, setWorn);
    rack.current = made;

    // open once the man and the clothes are ready to draw, or after six seconds on a very slow line
    let left = false;
    const slow = new Promise(resolve => setTimeout(resolve, 6000));
    Promise.race([Promise.all([decoded(images.model), decoded(images.garments)]), slow]).then(() => { if (!left) made.open(); });

    return () => { left = true; made.stop(); rack.current = null; };
  }, []);

  const item = items[worn ?? 0];
  return (
    <main style={pictures}>
      <div ref={room} className={css.room} aria-hidden="true" />
      <h1 ref={ghost} className={css.ghost} aria-label={store.name}>
        {[...store.name].map((letter, i) => <span key={i} aria-hidden="true">{letter}</span>)}
      </h1>

      <Cards ref={stage} />
      <Model look={worn === null ? null : item.look} />

      <Tabs onChange={() => rack.current?.lap()} />
      <Rail />
      <Arrows onStep={by => rack.current?.step(by)} />
      <BuyCard item={item} />
      <Cursor />

      <p className="sr-only" aria-live="polite">{worn !== null && `Now wearing: ${item.name}, $${item.price}`}</p>
    </main>
  );
}
