'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { calm } from '@/lib/motion';
import { tabs } from '@/lib/store';
import css from './Tabs.module.css';

/** The bar at the top. A white pill slides to the tab you pick. */
export function Tabs({ onChange }: { onChange: () => void }) {
  const [active, setActive] = useState(0);
  const bar = useRef<HTMLElement>(null);
  const pill = useRef<HTMLSpanElement>(null);

  // put the pill under the active tab, and keep it there when the text size changes
  useLayoutEffect(() => {
    const button = bar.current!.querySelectorAll('button')[active];
    const { style } = pill.current!;
    const fit = () => {
      style.width = `${button.offsetWidth}px`;
      style.transform = `translateX(${button.offsetLeft}px)`;
    };
    fit();
    const sizes = new ResizeObserver(fit);
    sizes.observe(button);
    return () => sizes.disconnect();
  }, [active]);

  // the pill starts in place; it only slides from the first click on
  useEffect(() => { requestAnimationFrame(() => pill.current?.setAttribute('data-ready', '')); }, []);

  const pick = (i: number, button: HTMLButtonElement) => {
    setActive(i);
    button.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
    onChange();
  };

  return (
    <nav ref={bar} className={`${css.tabs} glass`} aria-label="Categories" data-scrolls>
      <span ref={pill} className={css.pill} aria-hidden="true" />
      {tabs.map((tab, i) => (
        <button key={tab} type="button" className={css.tab} aria-pressed={i === active} onClick={e => pick(i, e.currentTarget)}>{tab}</button>
      ))}
    </nav>
  );
}
