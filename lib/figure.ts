import figure from './figure.json' with { type: 'json' };
import type { Slot } from './products.ts';

/**
 * He is a paper doll: a stack of cut-out photos on one canvas, 1080 wide and 2598 tall.
 * Every size of a garment is its own photo of him wearing it. figure.json says where each one sits,
 * in the same units as everything below.
 */
export const WIDTH = figure.width;
export const HEIGHT = figure.height;

type Box = readonly number[]; // x, y, width, height
type Point = readonly number[]; // x, y

type Photo = {
  box: Box;
  /** Where the picture of it tucked in goes. */
  tucked?: Box;
  /** The ends of long sleeves, drawn over his wrists. */
  cuffs?: Box;
  /** The inside of a long coat, seen behind his legs. */
  back?: Box;
  /** From this height down, his arms and hands are in front of it. */
  front?: number;
  /** The gap down the front of an open jacket. What's under it shows there, and below the hem. */
  gap?: { left: readonly Point[]; right: readonly Point[] };
  /** Where the body of a long-sleeved top starts and ends, so its sleeves stay inside a jacket's. */
  sides?: readonly number[];
  /** Long trousers hide his legs down to here. */
  legs?: number;
  /** Where a shoe starts to cover his foot. */
  ankle?: number;
  /** The shadow under his shoes. */
  floor?: Box;
};
type Garment = Partial<Photo> & {
  /** It has a hood, which sits outside a jacket's collar. */
  hood?: boolean;
  sizes?: Record<string, Photo>;
};

const him = figure.him as Record<'body' | 'hair' | 'arms', Box>;
const garments = figure.wear as Record<string, Garment>;

/** Something he has on. */
export type Worn = { slug: string; colour: string; size?: string };
/** What to draw: a garment, a colour and a size for each place on him. */
export type Outfit = { tucked: boolean } & Partial<Record<Slot, Worn>>;

/** The photo of a garment in one size. `end` is how the names of its pictures end. */
function photoOf({ slug, size = 'M' }: Worn): Photo & { hood?: boolean; end: string } {
  const { sizes, ...garment } = garments[slug] ?? {};
  const own = size === 'M' ? undefined : sizes?.[size];
  // a garment that isn't in the list has a picture the size of the whole canvas
  return { box: [0, 0, WIDTH, HEIGHT], ...garment, ...(own ?? sizes?.M), end: own ? `-${size.toLowerCase()}` : '' };
}

export type Layer = {
  /** The same key means the same picture in the same place, so there's nothing to change. */
  key: string;
  src: string;
  box: Box;
  z: number;
  /** Only what's inside this part of the canvas is drawn. */
  window?: string;
  /** The garment it goes with. */
  slug?: string;
  /** His own body, which only changes because the clothes do. */
  skin?: boolean;
};

const percent = (part: number, whole: number) => `${+((part / whole) * 100).toFixed(3)}%`;
const shape = (points: readonly Point[]) => `polygon(${points.map(([x, y]) => `${percent(x, WIDTH)} ${percent(y, HEIGHT)}`).join(',')})`;
const below = (y: number) => `inset(${percent(y, HEIGHT)} 0 0 0)`;

/** Down to where his shoes start, without the part of his legs that long trousers hide: a slim pair would show their edges. */
const bodyDown = (ankle: number, legs?: number) =>
  shape(legs ? [[0, 0], [1080, 0], [1080, 1200], [2, 1200], [2, Math.min(legs, ankle)], [1080, Math.min(legs, ankle)], [1080, ankle], [0, ankle]] : [[0, 0], [1080, 0], [1080, ankle], [0, ankle]]);

/** What shows of a top under an open jacket. */
function underJacket({ left, right }: NonNullable<Photo['gap']>, { sides = [84, 984], hood }: Garment) {
  const hem = left[left.length - 1][1];
  const [from, to] = sides;
  const neck = hood ? [[330, 470], [330, 330], [750, 330], [750, 470]] : [[left[0][0], 330], [right[0][0], 330]];
  return shape([...neck, ...right, [to, hem], [to, HEIGHT], [from, HEIGHT], [from, hem], ...left.toReversed()]);
}

/** Every picture that makes up an outfit, with its place in the stack. */
export function layersOf({ tucked, top, bottom, outer, shoes, head, eyes, bag }: Outfit): Layer[] {
  const layers: Layer[] = [];
  const add = (z: number, src: string, box: Box, more: Pick<Layer, 'window' | 'slug' | 'skin'> = {}) =>
    layers.push({ key: [z, src, more.window].join(' '), src: `/look/${src}.webp`, box, z, ...more });
  const garment = (z: number, piece: Worn, window?: string) => {
    const { box, end } = photoOf(piece);
    add(z, `wear/${piece.slug}-${piece.colour}${end}`, box, { slug: piece.slug, window });
  };

  const jacket = outer && photoOf(outer);
  const shirt = top && photoOf(top);
  const legwear = bottom && photoOf(bottom);
  const foot = shoes && photoOf(shoes);
  const tuck = tucked && shirt?.tucked;
  const window = shirt && jacket?.gap && underJacket(jacket.gap, shirt);

  if (shoes && foot?.floor) add(10, `wear/${shoes.slug}-floor`, foot.floor);
  if (outer && jacket?.back) add(20, `wear/${outer.slug}-back${jacket.end}`, jacket.back, { slug: outer.slug });
  add(30, 'him/body', him.body, { window: bodyDown(foot?.ankle ?? HEIGHT, legwear?.legs), slug: bottom?.slug, skin: true });
  if (!head) add(35, 'him/hair', him.hair);
  if (shoes) garment(40, shoes);

  // whoever's sleeves reach furthest decides what his arms do
  const sleeved = jacket ? outer : top;
  const sleeve = jacket ?? shirt;
  const arms = (z: number, window?: string) => add(z, 'him/arms', him.arms, { window, slug: sleeved?.slug, skin: true });
  if (!sleeve?.cuffs) arms(tuck ? 45 : 70);

  if (top && shirt && tuck) add(50, `wear/${top.slug}-${top.colour}${shirt.end}-tucked`, tuck, { slug: top.slug, window });
  if (bottom) garment(60, bottom);
  if (top && !tuck) garment(80, top, window);
  if (outer) garment(90, outer);
  if (bag) garment(100, bag);

  arms(110, below(sleeve?.front ?? 1300));
  if (sleeved && sleeve?.cuffs) add(120, `wear/${sleeved.slug}-${sleeved.colour}${sleeve.end}-cuffs`, sleeve.cuffs, { slug: sleeved.slug });
  if (head) garment(130, head);
  if (eyes) garment(140, eyes);
  return layers;
}

/** A box on the canvas, as CSS. */
export const place = ([x, y, width, height]: Box) => ({ left: percent(x, WIDTH), top: percent(y, HEIGHT), width: percent(width, WIDTH), height: percent(height, HEIGHT) });
