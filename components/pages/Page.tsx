import Link from 'next/link';
import { store } from '@/lib/store';
import css from './Page.module.css';

const small = [['/sizes', 'Size guide'], ['/delivery', 'Delivery and returns'], ['/contact', 'Contact'], ['/privacy', 'Privacy']] as const;

/** A page to read: one tall pane of smoked glass, standing in one of his rooms. */
export function Page({ title, lead, shape, children }: { title: string; lead?: string; /** A wide pane for a form and a list side by side, or a note that leaves room for the picture behind it. */ shape?: 'wide' | 'note'; children?: React.ReactNode }) {
  return (
    <main id="main" className={css.page} data-shape={shape}>
      <div className={`${css.pane} smoke`}>
        <h1>{title}</h1>
        {lead && <p className={css.lead}>{lead}</p>}
        <div className={css.text}>{children}</div>
        <Foot />
      </div>
    </main>
  );
}

export function Foot() {
  return (
    <footer className={css.foot}>
      <nav aria-label="Help"><ul>{small.map(([href, name]) => <li key={href}><Link href={href} className="link">{name}</Link></li>)}</ul></nav>
      <p>© {new Date().getFullYear()} {store.name}</p>
    </footer>
  );
}
