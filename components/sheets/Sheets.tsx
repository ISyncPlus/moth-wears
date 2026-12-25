'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { inFittingRoom } from '@/lib/places';
import { news } from '@/lib/state';
import { BagSheet } from './BagSheet';
import { FitSheet } from './FitSheet';
import { FittingSheet } from './FittingSheet';
import { MenuSheet } from './MenuSheet';
import { closeSheet } from './Sheet';

/** The panels every page shares. */
export function Sheets() {
  const path = usePathname();
  // going to another page closes whatever was open; turning the rack doesn't
  useEffect(() => { if (!inFittingRoom(path)) closeSheet(); }, [path]);
  return (
    <>
      <MenuSheet />
      <BagSheet />
      <FittingSheet />
      <FitSheet />
      <p className="sr-only" role="status">{news.use()}</p>
    </>
  );
}
