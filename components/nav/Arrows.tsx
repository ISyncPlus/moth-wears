import css from './Arrows.module.css';

export function Arrows({ onStep }: { onStep: (by: -1 | 1) => void }) {
  return (
    <>
      <button type="button" className={`${css.arrow} ${css.left} glass`} aria-label="Previous garment" onClick={() => onStep(-1)}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
      </button>
      <button type="button" className={`${css.arrow} ${css.right} glass`} aria-label="Next garment" onClick={() => onStep(1)}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
      </button>
    </>
  );
}
