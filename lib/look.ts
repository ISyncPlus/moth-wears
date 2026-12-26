import type { View } from './camera.ts';
import { isObject } from './check.ts';
import type { Outfit } from './figure.ts';
import { sizeFor, type Measurements } from './fit.ts';
import { colourOf, find, inTab, type Product, type Slot, type Tab } from './products.ts';
import { store } from './store.ts';

/** What he has on, and the colours and sizes picked so far. */
export type Look = {
  on: Record<Slot, string | null>;
  /** null until somebody chooses: then tops are left out, except where the waistband is what you came to see. */
  tuck: boolean | null;
  picks: Record<string, { colour?: string; size?: string }>;
};

const slots: Slot[] = ['top', 'bottom', 'outer', 'shoes', 'head', 'eyes', 'bag'];
/** He's never without these. */
const always: Slot[] = ['top', 'bottom', 'shoes'];

export const firstLook: Look = { on: { ...store.firstLook, outer: null, head: null, eyes: null, bag: null }, tuck: null, picks: {} };

/** Saved looks outlive the products in them, so anything the shop no longer sells is swapped out. */
export function checkLook(saved: unknown): Look {
  if (!isObject(saved)) return firstLook;
  const on = { ...firstLook.on };
  if (isObject(saved.on)) for (const slot of slots) {
    const slug = saved.on[slot];
    if (typeof slug === 'string' && find(slug)?.slot === slot) on[slot] = slug;
  }
  const picks: Look['picks'] = {};
  if (isObject(saved.picks)) for (const [slug, pick] of Object.entries(saved.picks)) {
    const product = find(slug);
    if (!product || !isObject(pick)) continue;
    const { colour, size } = pick;
    picks[slug] = {
      ...(product.colours.some(({ id }) => id === colour) && { colour: colour as string }),
      ...(product.sizes.includes(size as string) && { size: size as string }),
    };
  }
  return { on, picks, tuck: typeof saved.tuck === 'boolean' ? saved.tuck : null };
}

export const wear = (now: Look, product: Product): Look =>
  now.on[product.slot] === product.slug ? now : { ...now, on: { ...now.on, [product.slot]: product.slug } };

export const takeOff = (now: Look, slot: Slot): Look =>
  always.includes(slot) || !now.on[slot] ? now : { ...now, on: { ...now.on, [slot]: null } };

export const pick = (now: Look, product: Product, choice: { colour?: string; size?: string }): Look =>
  ({ ...now, picks: { ...now.picks, [product.slug]: { ...now.picks[product.slug], ...choice } } });

export const colourPicked = (now: Look, product: Product) => colourOf(product, now.picks[product.slug]?.colour);

/** The products he has on, from the head down. */
export const pieces = (now: Look): Product[] =>
  (['head', 'eyes', 'outer', 'top', 'bag', 'bottom', 'shoes'] as const).flatMap(slot => find(now.on[slot]) ?? []);

/** The product to show when a tab opens: the one he has on, or the first on the rack. */
export const lastIn = (now: Look, tab: Tab): Product => pieces(now).find(product => product.tab === tab) ?? inTab(tab)[0];

export const canTuck = (now: Look) => Boolean(find(now.on.top)?.tucks);

/** Is the top tucked in, seen from here? */
export const tucked = (now: Look, view: View) => canTuck(now) && (now.tuck ?? view === 'bottom');

/** The size of something: the one picked for it, or the one that should fit. */
export const sizeOf = (now: Look, product: Product, body: Measurements) => sizeFor(product, now.picks[product.slug]?.size, body);

/** What to draw. He takes his jacket off while you're choosing what goes under it. */
export function outfitOf(now: Look, view: View, body: Measurements = {}): Outfit {
  const outfit: Outfit = { tucked: tucked(now, view) };
  for (const product of pieces(now)) {
    if (product.slot === 'outer' && (view === 'top' || view === 'bottom')) continue;
    outfit[product.slot] = { slug: product.slug, colour: colourPicked(now, product).id, size: sizeOf(now, product, body) };
  }
  return outfit;
}
