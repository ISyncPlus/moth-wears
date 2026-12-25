import type { Ref } from 'react';
import { word } from '@/lib/brand';
import { MothShape } from '../house/Logo';
import css from './Word.module.css';

const Letter = ({ name }: { name: 'M' | 'T' | 'H' }) => {
  const { x, width, d } = word[name];
  return (
    <span data-letter className={css.letter} style={{ '--x': x, '--w': width } as React.CSSProperties}>
      <svg viewBox={`0 0 ${width} ${word.height}`}><path d={d} /></svg>
    </span>
  );
};

/** MOTH, across the wall behind him. He stands between the lamp and the T. */
export function Word({ ref, mothIsHome }: { ref: Ref<HTMLDivElement>; mothIsHome: boolean }) {
  return (
    <div className={css.place} aria-hidden="true">
      <div ref={ref} className={css.word}>
        <div className={css.left}>
          <Letter name="M" />
          <span data-letter className={`${css.letter} ${css.lamp}`} style={{ '--x': word.O.x, '--w': word.O.width } as React.CSSProperties}>
            <span id="lamp" className={css.moth} data-away={!mothIsHome || undefined}><MothShape /></span>
          </span>
        </div>
        <div className={css.right}><Letter name="T" /><Letter name="H" /></div>
      </div>
    </div>
  );
}
