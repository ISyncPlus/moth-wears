'use client';

import { sheet, type SheetName } from '@/lib/state';

/** A button on a page that opens one of the panels. */
export function OpenSheet({ name, quiet = false, children }: { name: SheetName; quiet?: boolean; children: React.ReactNode }) {
  return <button type="button" className={`button${quiet ? ' quiet' : ''}`} aria-haspopup="dialog" onClick={() => sheet.set(name)}>{children}</button>;
}
