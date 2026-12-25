'use client';

import { useLayoutEffect, useRef } from 'react';
import { FLIGHT, path } from '@/lib/flight';
import { flight } from '@/lib/state';
import { MothShape } from '../house/Logo';
import css from './Moth.module.css';

/** The moth, on its way from the lamp to your bag. */
export function Moth() {
  const trip = flight.use();
  const el = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!trip) return;
    const { from, to } = trip;
    const points = path(from, to);
    const flying = el.current!.animate(points.map(({ x, y, turn }, i) => {
      const size = (from.width * (1 - i / points.length) + 22 * (i / points.length)) / 100;
      return { transform: `translate(${x}px,${y}px) rotate(${turn}deg) scale(${size})`, opacity: i === points.length - 1 ? 0 : 1 };
    }), { duration: FLIGHT, easing: 'cubic-bezier(.45,.1,.5,1)', fill: 'both' });
    flying.onfinish = () => flight.set(now => (now === trip ? null : now));
    return () => flying.cancel();
  }, [trip]);

  if (!trip) return null;
  return <div ref={el} className={css.moth} aria-hidden="true"><MothShape wing={css.wing} /></div>;
}
