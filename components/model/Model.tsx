'use client';

import { useLayoutEffect, useRef } from 'react';
import { calm } from '@/lib/motion';
import css from './Model.module.css';

const SWEEP: KeyframeAnimationOptions = { duration: 950, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' };

const dress = (figure: HTMLElement, look: number) => { figure.style.backgroundPositionX = `${look * 25}%`; };

/** The man. When `look` changes, a line of light sweeps down him and leaves him in the new outfit. */
export function Model({ look }: { look: number | null }) {
  const now = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (look === null) return;
    let running: Animation[] = [];

    /** The new outfit becomes the current one. Also runs if another garment arrives mid-sweep, so nothing snaps back. */
    const finish = () => {
      dress(now.current!, look);
      now.current!.style.visibility = 'visible';
      running.forEach(animation => animation.cancel());
      running = [];
    };
    if (calm()) return finish();

    dress(next.current!, look);
    const reveal = next.current!.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], SWEEP);
    running = [
      reveal,
      // the old outfit leaves as the line passes, so its sleeves don't stick out from behind the new one (1px overlap: no gap)
      now.current!.animate([{ clipPath: 'inset(calc(0% - 1px) 0 0 0)' }, { clipPath: 'inset(calc(100% - 1px) 0 0 0)' }], SWEEP),
      next.current!.animate([{ transform: 'scale(1.012)' }, { transform: 'scale(1)' }], { duration: 1250, easing: 'ease-out' }),
      grid.current!.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)', offset: .5 }, { clipPath: 'inset(100% 0 0 0)' }], { ...SWEEP, duration: 1092 }),
      line.current!.animate([
        { top: '0%', transform: 'scaleX(.2)', opacity: 0 },
        { top: '6%', transform: 'scaleX(1)', opacity: 1, offset: .08 },
        { top: '94%', transform: 'scaleX(1)', opacity: 1, offset: .92 },
        { top: '100%', transform: 'scaleX(.2)', opacity: 0 },
      ], SWEEP),
    ];
    reveal.onfinish = finish;
    return finish;
  }, [look]);

  return (
    <div className={css.model} aria-hidden="true">
      <div ref={now} className={css.now} />
      <div ref={next} className={css.next} />
      <div ref={grid} className={css.grid} />
      <div ref={line} className={css.scan} />
    </div>
  );
}
