'use client';

import { useLayoutEffect, useRef } from 'react';
import { calm, EASE } from '@/lib/motion';
import css from './Roll.module.css';

/** One line of text. When it changes, the old words roll up and out while the new ones follow from below. */
export function Roll({ text, className = '' }: { text: string; className?: string }) {
  const now = useRef<HTMLSpanElement>(null);
  const old = useRef<HTMLSpanElement>(null);
  const shown = useRef(text);

  useLayoutEffect(() => {
    if (shown.current === text) return;
    const before = shown.current;
    shown.current = text;
    if (calm()) return;

    const leaver = old.current!;
    leaver.textContent = before;
    const leaving = leaver.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-110%)' }], { duration: 620, easing: EASE, fill: 'forwards' });
    const arriving = now.current!.animate([{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }], { duration: 620, easing: EASE });
    const clear = () => { leaver.textContent = ''; leaving.cancel(); arriving.cancel(); };
    leaving.onfinish = clear;
    return clear;
  }, [text]);

  return (
    <span className={`${css.line} ${className}`}>
      <span ref={now}>{text}</span>
      <span ref={old} aria-hidden="true" />
    </span>
  );
}
