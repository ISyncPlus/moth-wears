import type { Slot } from './products.ts';

/** What the shop is showing: something on the rack, or everything he has on. */
export type View = Slot | 'look';

type Shot = {
  /** The part of him to fit on the screen, in figure units from the top of the canvas. */
  from: number;
  to: number;
  /** Half the gap he needs between the letters on the wall. */
  half: number;
  /** His feet stand on the floor, so they decide where he goes. Otherwise it's the top of his head. */
  feet?: boolean;
  /** Get close enough that his face is out of the picture, not cut in half by the top of the screen. */
  headless?: boolean;
};

const shots: Record<View, Shot> = {
  top: { from: 50, to: 1520, half: 165 }, // down to the hem of the longest XL
  bag: { from: 50, to: 1520, half: 165 },
  outer: { from: 50, to: 1945, half: 175 },
  head: { from: 40, to: 1000, half: 190 },
  eyes: { from: 40, to: 1000, half: 190 },
  bottom: { from: 1010, to: 2560, half: 410, feet: true, headless: true },
  shoes: { from: 1690, to: 2560, half: 240, feet: true },
  look: { from: 50, to: 2560, half: 385, feet: true },
};

export type Frame = {
  width: number;
  height: number;
  /** He can use the screen from here… */
  brow: number;
  /** …down to here, the top of the buy card. */
  sill: number;
};

const SHOULDERS = 440;

/** Where the wall meets the floor in the photos of the rooms, as a share of their height. */
const SKIRTING = 0.785;

/** Moves the camera: how big he is, where he stands, and how far to step into the room behind him. */
export function camera(view: View, { width, height, brow, sill }: Frame) {
  const { from, to, half, feet, headless } = shots[view];
  // narrow screens are filled by his shoulders long before his feet reach the floor
  const fits = Math.min((sill - brow) / (to - from), feet ? Infinity : (width * 0.66) / 820);
  const scale = headless ? Math.max(fits, sill / (to - SHOULDERS)) : fits;
  const y = feet ? sill - to * scale : brow - from * scale;
  // the photo covers the window with 3% to spare on every side; its floor has to start a little way behind his heels
  const photo = 1.06 * Math.max(height, (width * 9) / 16);
  const line = y + 2523 * scale - Math.max(26, 190 * scale);
  return {
    scale,
    x: width / 2 - 540 * scale,
    y,
    gap: half * scale + 10,
    room: feet ? Math.max(1.12, (1.03 * height - line) / ((1 - SKIRTING) * photo)) : 1.08,
  };
}
export type Camera = ReturnType<typeof camera>;
