import figure from './figure.json' with { type: 'json' };
import type { Slot } from './products.ts';

/**
 * He is a paper doll: a stack of cut-out pictures on one canvas, 1080 wide and 2598 tall.
 * figure.json says where each picture sits on it. All the numbers below are in the same units.
 */
export const WIDTH = figure.width;
export const HEIGHT = figure.height;

type Box = readonly number[]; // x, y, width, height
type Wear = {
  box: Box;
  /** The ends of long sleeves, drawn over his wrists. */
  cuffs?: Box;
  /** The inside of a long coat, seen behind his legs. */
  back?: Box;
  /** How far down an open jacket shows what's under it. */
  opening?: number;
  /** Where a shoe starts to cover his foot. */
  ankle?: number;
  /** The shadow under his shoes. */
  floor?: Box;
  /** It has a hood, which sits outside a jacket's collar. */
  hood?: boolean;
};

const him = figure.him as Record<'body' | 'hair' | 'arms' | 'tuck', Box>;
const garments = figure.wear as Record<string, Wear>;
/** A garment that isn't in the list has a picture the size of the whole canvas. */
const CANVAS: Wear = { box: [0, 0, WIDTH, HEIGHT] };
const garmentOf = (piece: { slug: string } | undefined) => piece && (garments[piece.slug] ?? CANVAS);

/** What to draw: a garment and its colour for each place on him. */
export type Outfit = { tucked: boolean } & Partial<Record<Slot, { slug: string; colour: string }>>;

export type Layer = {
  /** The same key means the same picture in the same place, so there's nothing to change. */
  key: string;
  src: string;
  box: Box;
  z: number;
  /** Only what's inside this part of the canvas is drawn. */
  window?: string;
  /** Only this part of the picture is drawn, wherever it hangs. */
  part?: string;
  /** The garment it belongs to, so its size can change. */
  slug?: string;
  /** His arms go with the clothes. This is where the wrist is, and whether a sleeve holds it or it hangs free. */
  wrist?: { x: number; held: boolean };
};

const percent = (part: number, whole: number) => `${+((part / whole) * 100).toFixed(3)}%`;
type Points = [x: number, y: number][];
const shape = (points: Points) => `polygon(${points.map(([x, y]) => `${percent(x, WIDTH)} ${percent(y, HEIGHT)}`).join(',')})`;

/** Under a jacket: the open front, the collar or hood, and whatever hangs below the hem. */
const front = (hood = false): Points => (hood ? [[356, 470], [374, 380], [709, 380], [724, 470]] : [[388, 470], [420, 380], [664, 380], [692, 470]]);
const underJacket = (y: number, hood?: boolean) => shape([...front(hood), [744, 560], [744, y], [814, y], [814, 1470], [266, 1470], [266, y], [336, y], [336, 560]]);
/** Tucked in: the body of the top narrows into the waistband. Everything above that, and the sleeves, is drawn again over his arms. */
const TUCKED = shape([[84, 310], [984, 310], [984, 1010], [800, 1010], [794, 1050], [784, 1080], [772, 1104], [761, 1122], [736, 1150], [736, 1210], [345, 1210], [345, 1150], [320, 1122], [309, 1104], [296, 1080], [286, 1050], [281, 1010], [84, 1010]]);
const OVER_ARMS = shape([[84, 300], [984, 300], [984, 1130], [790, 1130], [774, 1095], [774, 918], [306, 918], [306, 1095], [290, 1130], [84, 1130]]);
const TUCKED_UNDER_JACKET = shape([...front(), [744, 560], [744, 1210], [336, 1210], [336, 560]]);
/** Down to where his shoes start. Long trousers hide his legs, so they aren't drawn: a slim pair would show their edges. */
const bodyDown = (ankle: number, long: boolean) => shape(long ? [[0, 0], [1080, 0], [1080, 1200], [2, 1200], [2, 2290], [1080, 2290], [1080, ankle], [0, ankle]] : [[0, 0], [1080, 0], [1080, ankle], [0, ankle]]);
/** One arm, from `y` down. */
const arm = (side: 'left' | 'right', y: number) => `inset(${percent(y, HEIGHT)} ${side === 'left' ? '50%' : '0'} 0 ${side === 'left' ? '0' : '50%'})`;
const WRISTS = { left: 205, right: 875 };

const file = (name: string) => `/look/wear/${name}.webp`;

/** Every picture that makes up an outfit, with its place in the stack. */
export function layersOf({ tucked, top, bottom, outer, shoes, head, eyes, bag }: Outfit): Layer[] {
  const layers: Layer[] = [];
  const add = (z: number, src: string, box: Box, more: Pick<Layer, 'window' | 'part' | 'slug' | 'wrist'> = {}) =>
    layers.push({ key: [z, src, more.window, more.part].join(' '), src, box, z, ...more });
  const garment = (z: number, piece: { slug: string; colour: string }, more: Pick<Layer, 'window' | 'part'> = {}) =>
    add(z, file(`${piece.slug}-${piece.colour}`), garmentOf(piece)!.box, { slug: piece.slug, ...more });

  const jacket = garmentOf(outer);
  const foot = garmentOf(shoes);
  const sleeved = outer ?? (garmentOf(top)?.cuffs ? top : undefined); // whose sleeves reach his wrists
  const arms = (z: number, from: number) => {
    for (const side of ['left', 'right'] as const) add(z, '/look/him/arms.webp', him.arms, { part: arm(side, from), slug: (sleeved ?? top)?.slug, wrist: { x: WRISTS[side], held: Boolean(sleeved) } });
  };

  if (shoes && foot?.floor) add(10, file(`${shoes.slug}-floor`), foot.floor);
  if (outer && jacket?.back) add(20, file(`${outer.slug}-back`), jacket.back, { slug: outer.slug });
  const legs = garmentOf(bottom);
  add(30, '/look/him/body.webp', him.body, { window: bodyDown(foot?.ankle ?? HEIGHT, Boolean(legs && legs !== CANVAS && legs.box[1] + legs.box[3] > 2290)) });
  if (!head) add(35, '/look/him/hair.webp', him.hair);
  if (shoes) garment(40, shoes);

  if (top && tucked) {
    garment(50, top, { window: jacket ? TUCKED_UNDER_JACKET : TUCKED });
    add(55, '/look/him/tuck.webp', him.tuck);
  }
  if (bottom) garment(60, bottom);
  if (!sleeved) arms(70, 0);
  if (top && !tucked) garment(80, top, jacket && { window: underJacket(jacket.opening ?? 1300, garmentOf(top)?.hood) });
  if (top && tucked && !sleeved) garment(80, top, { part: OVER_ARMS });
  if (outer) garment(90, outer);
  if (bag) garment(100, bag);

  arms(110, 1300); // his hands, over everything
  const cuffs = garmentOf(sleeved)?.cuffs;
  if (sleeved && cuffs) add(120, file(`${sleeved.slug}-${sleeved.colour}-cuffs`), cuffs, { slug: sleeved.slug });
  if (head) garment(130, head);
  if (eyes) garment(140, eyes);
  return layers;
}

/** Bigger sizes hang wider and longer. The pictures are of a medium. */
const stretch: Record<string, readonly [wide: number, long: number]> = { S: [0.955, 0.972], M: [1, 1], L: [1.05, 1.028], XL: [1.1, 1.055] };
export function sizing(slot: Slot, size: string | undefined): readonly [wide: number, long: number] {
  const [wide, long] = stretch[size ?? 'M'] ?? stretch.M;
  return slot === 'outer' ? [wide, Math.max(long, 1)] : [wide, long]; // a shorter jacket would show the gap behind its hem
}

/** The point that stays still when a size changes: the back of the neck, or the front of the waist. */
export const pivot = (slot: Slot): readonly [x: number, y: number] => (slot === 'bottom' ? [541, 1122] : [540, 470]);
/** Everybody's neck is about the same, so a big size keeps a medium collar. This is the part of the canvas it's in. */
export const COLLAR = shape([[400, 360], [680, 360], [680, 520], [620, 580], [460, 580], [400, 520]]);

/** As CSS, for a point and a box on the canvas. */
export const point = ([x, y]: readonly [x: number, y: number]) => `${percent(x, WIDTH)} ${percent(y, HEIGHT)}`;
export const place = ([x, y, width, height]: Box) => ({ left: percent(x, WIDTH), top: percent(y, HEIGHT), width: percent(width, WIDTH), height: percent(height, HEIGHT) });
