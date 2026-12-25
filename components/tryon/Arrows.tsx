import { icons } from '../house/icons';
import css from './Arrows.module.css';

export function Arrows({ onStep }: { onStep: (by: -1 | 1) => void }) {
  return (
    <>
      <button type="button" className={`${css.arrow} ${css.left} milk`} aria-label="Previous on the rack" onClick={() => onStep(-1)}>{icons.left}</button>
      <button type="button" className={`${css.arrow} ${css.right} milk`} aria-label="Next on the rack" onClick={() => onStep(1)}>{icons.right}</button>
    </>
  );
}
