'use client';

import { useEffect, useRef } from 'react';
import { calm, framesSince, share } from '@/lib/motion';
import css from './Cursor.module.css';

/** The glass ring that stands in for the mouse pointer. Not used for touch. */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches) return;
    const el = ring.current!;
    const html = document.documentElement;
    const off = new AbortController();
    const { signal } = off;
    let x = 0, y = 0, toX = 0, toY = 0;
    let inside = false, last = 0, looked = 0, raf = 0;

    /** What is under the pointer decides how the ring looks. */
    const look = () => {
      // an open sheet covers everything, this ring included, so it gets the normal pointer
      const sheet = document.querySelector('dialog[open]') !== null;
      html.classList.toggle('own-cursor', !sheet);
      el.toggleAttribute('data-on', !sheet);
      if (sheet) return;
      const under = document.elementFromPoint(toX, toY);
      const mode = 'dragging' in html.dataset ? 'drag'
        : under?.closest('button, a') ? 'btn'
        : under?.closest('[data-card]') ? 'try'
        : under?.closest('[data-stage]') ? 'drag' : 'plain';
      if (el.dataset.mode !== mode) el.dataset.mode = mode;
    };
    const hide = () => { inside = false; delete el.dataset.on; };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const k = calm() ? 1 : share(.22, framesSince(last, now));
      last = now;
      x += (toX - x) * k;
      y += (toY - y) * k;
      el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
      // cards keep moving under a resting pointer, so look again now and then
      if (inside && now - looked > 100) { looked = now; look(); }
    };
    raf = requestAnimationFrame(frame);

    addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return hide();
      toX = e.clientX;
      toY = e.clientY;
      if (!inside) {
        inside = true;
        x = toX;
        y = toY;
      }
      look();
    }, { signal });
    addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') el.dataset.down = ''; }, { signal });
    addEventListener('pointerup', () => { delete el.dataset.down; }, { signal });
    addEventListener('pointercancel', () => { delete el.dataset.down; }, { signal });
    html.addEventListener('pointerleave', hide, { signal });

    return () => { off.abort(); cancelAnimationFrame(raf); html.classList.remove('own-cursor'); hide(); };
  }, []);

  return (
    <div ref={ring} className={css.cursor} aria-hidden="true">
      <span className={css.ring} />
      <span className={css.dot} />
      <span className={`${css.text} ${css.try}`}>TRY ON</span>
      <span className={`${css.text} ${css.drag}`}>DRAG</span>
    </div>
  );
}
