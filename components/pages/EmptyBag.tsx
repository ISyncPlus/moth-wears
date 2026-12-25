'use client';

import { useEffect } from 'react';
import { bag } from '@/lib/state';

/** Paid for, so it comes out of the bag. */
export function EmptyBag() {
  useEffect(() => { bag.set([]); }, []);
  return null;
}
