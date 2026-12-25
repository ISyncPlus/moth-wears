'use client';

import Link from 'next/link';
import { sheet } from '@/lib/state';
import { store } from '@/lib/store';
import { BagButton } from './BagButton';
import { icons } from './icons';
import { Mark } from './Logo';
import { Tabs } from './Tabs';
import css from './Header.module.css';

/** Along the top of every page: the shop's name, the tabs and the menu. */
export function Header() {
  return (
    <header id="header" className={css.header}>
      <a href="#main" className={css.skip}>Skip to the page</a>
      <Link href="/" className={`${css.name} milk`}><Mark small className={css.mark} /><span>{store.name}</span></Link>
      <div className={css.tabs}><Tabs /></div>
      <div className={css.end}>
        <BagButton className={`${css.bag} milk`} />
        <button type="button" className={`${css.menu} milk`} aria-haspopup="dialog" onClick={() => sheet.set('menu')}><span>Menu</span>{icons.menu}</button>
      </div>
    </header>
  );
}
