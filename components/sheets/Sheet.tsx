'use client';

import { useEffect, useId, useRef } from 'react';
import { icons } from '../house/icons';
import css from './Sheet.module.css';
import { sheet, type SheetName } from '@/lib/state';

export const closeSheet = () => sheet.set(null);

/** A panel of smoked glass that slides in from the side, or up from the bottom on a phone. Escape or a click outside closes it. */
export function Sheet({ name, title, children, foot }: { name: SheetName; title: string; children: React.ReactNode; foot?: React.ReactNode }) {
  const open = sheet.use() === name;
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const outside = useRef(false); // dragging out of a text box isn't a click outside

  useEffect(() => {
    const el = dialog.current!;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={dialog} className={css.sheet} aria-labelledby={id}
      onClose={() => { if (sheet.get() === name) closeSheet(); }}
      onPointerDown={e => { outside.current = e.target === e.currentTarget; }}
      onClick={e => { if (outside.current && e.target === e.currentTarget) closeSheet(); }}
    >
      <div className={`${css.panel} smoke`}>
        <header className={css.head}>
          <h2 id={id}>{title}</h2>
          <button type="button" className={css.close} aria-label="Close" onClick={closeSheet}>{icons.close}</button>
        </header>
        <div className={css.body}>{children}</div>
        {foot && <footer className={css.foot}>{foot}</footer>}
      </div>
    </dialog>
  );
}
