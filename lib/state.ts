import { checkBag, type Line } from './bag.ts';
import { checkMeasurements, type Measurements } from './fit.ts';
import { checkLook, firstLook, type Look } from './look.ts';
import type { Room } from './products.ts';
import { checkLooks } from './saved.ts';
import { remembered, shared } from './shared.ts';

// Kept in the visitor's own browser between visits. Nothing here is sent anywhere.
export const look = remembered<Look>('moth-look', firstLook, checkLook);
export const bag = remembered<Line[]>('moth-bag', [], checkBag);
export const measurements = remembered<Measurements>('moth-fit', {}, checkMeasurements);
export const savedLooks = remembered<Look[]>('moth-looks', [], checkLooks);

// Forgotten when the page closes.

/** The panel that's open. One at a time. */
export type SheetName = 'menu' | 'bag' | 'fitting' | 'fit' | 'details';
export const sheet = shared<SheetName | null>(null);
/** What was just done, said aloud by screen readers. */
export const news = shared('');
/** Lets a page walk through the house as you scroll. */
export const wander = shared<Room | null>(null);
/** False while the moth is off the lamp. */
export const mothIsHome = shared(true);
/** Where the moth is flying from and to, or null when it isn't. */
export const flight = shared<{ from: DOMRect; to: DOMRect } | null>(null);
