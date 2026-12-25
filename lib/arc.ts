/** Where every card on the arc goes. Pure sums, no page needed, so tests/ can check them. */

/** Five garments, each on two cards, so the arc has no end. */
export const ITEMS = 5;
export const CARDS = ITEMS * 2;

/** Phones, and tablets held upright, get a wider spread. The stylesheets use the same rule. */
const upright = (width: number, height: number) => width < 768 || height >= width;

/** How far out a card sits, as a share of the screen width, when it is 0, 1, 2, 3, 4 or 5 places from the middle. */
const WIDE = [0, 0.215, 0.345, 0.432, 0.49, 0.52] as const;
const NARROW = [0, 0.36, 0.5, 0.56, 0.6, 0.62] as const;

export const mod = (n: number, m: number) => ((n % m) + m) % m;

const reach = (width: number, height: number) => (upright(width, height) ? NARROW : WIDE);

/** Pixels of drag that turn the arc by one card. */
export const stepWidth = (width: number, height: number) => reach(width, height)[1] * width;

export function xAt(a: number, width: number, height: number) {
  const xs = reach(width, height);
  const i = Math.min(Math.floor(a), xs.length - 2);
  return (xs[i] + (xs[i + 1] - xs[i]) * Math.min(a - i, 1)) * width;
}

/** How far card i is from the middle, in cards: negative on the left, from -5 up to 5. */
export const offset = (i: number, pos: number) => mod(i - pos + CARDS / 2, CARDS) - CARDS / 2;

export type View = {
  width: number;
  height: number;
  /** Seconds, for the bob. */
  time: number;
  /** Pointer position from -0.5 to 0.5, smoothed. */
  sx: number;
  /** The opening, from 0 to 1, already eased. */
  intro: number;
  /** Reduced motion: no bob. */
  still: boolean;
};

export type Placement = { x: number; y: number; z: number; ry: number; scale: number; blur: number; opacity: number; layer: number };

export function place(i: number, pos: number, v: View): Placement {
  const u = offset(i, pos);
  const a = Math.abs(u);
  const side = Math.sign(u);

  let s: number, z: number, ry: number;
  let opacity = 1, blur = 0;
  if (a < 1) {
    // passing behind the model
    s = 0.55 + 0.45 * a;
    z = -260 * (1 - a);
    ry = -side * 16 * a;
    opacity = a;
  } else {
    s = 1 / (1 + 0.3 * (a - 1) ** 1.15);
    z = -110 * (a - 1);
    ry = -side * (16 + 9 * Math.min(2, a - 1));
    blur = Math.max(0, a - 1.6) * 2.4;
    if (a > 3.4) opacity = Math.max(0, 1 - (a - 3.4) / 0.8);
  }

  const bob = v.still ? 0 : Math.sin(v.time * 1.1 + i * 1.7) * v.height * 0.006 * Math.min(1, a);
  return {
    x: side * xAt(a, v.width, v.height) * v.intro,
    y: bob - (1 - s) * v.height * 0.04,
    z,
    ry: ry + v.sx * 10,
    scale: s * (0.6 + 0.4 * v.intro),
    blur,
    opacity: opacity * v.intro,
    layer: a < 1 ? 1 : Math.round(100 - 10 * a),
  };
}
