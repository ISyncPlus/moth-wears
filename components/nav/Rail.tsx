import { rail } from '@/lib/store';
import { icons } from './icons';
import css from './Rail.module.css';

/** The icons down the left. An icon without a link in lib/store.ts is there for looks and says so to screen readers. */
export function Rail() {
  return (
    <nav className={`${css.rail} glass`} aria-label="Shop">
      {rail.map(({ icon, label, href }, i) =>
        href ? <a key={icon} className={css.button} href={href} aria-label={label} title={label} aria-current={i === 0 ? 'page' : undefined}>{icons[icon]}</a>
          : <button key={icon} type="button" className={css.button} aria-label={label} title={label} aria-disabled="true">{icons[icon]}</button>)}
    </nav>
  );
}
