import { inStock } from './bag.ts';
import { isObject } from './check.ts';
import type { Product } from './products.ts';

/** Body measurements in centimetres. Kept in this browser and nowhere else. */
export type Measurements = { chest?: number; waist?: number; foot?: number };
export type Measure = keyof Measurements;

/** The size guide: the largest measurement each size is cut for. Samples. Swap in your maker's own chart. */
export const chart = {
  chest: [['S', 90, 97], ['M', 98, 104], ['L', 105, 111], ['XL', 112, 119]],
  waist: [['S', 74, 81], ['M', 82, 88], ['L', 89, 96], ['XL', 97, 104]],
  foot: [['41', 25.5, 26], ['42', 26.1, 26.7], ['43', 26.8, 27.3], ['44', 27.4, 28], ['45', 28.1, 28.7], ['46', 28.8, 29.4]],
} as const satisfies Record<Measure, readonly (readonly [size: string, from: number, to: number])[]>;

/** Numbers outside these are typing mistakes, or inches typed as centimetres. */
export const limits: Record<Measure, readonly [least: number, most: number]> = { chest: [70, 160], waist: [55, 160], foot: [20, 34] };

export const measureFor = (product: Product): Measure | null =>
  product.slot === 'top' || product.slot === 'outer' ? 'chest' : product.slot === 'bottom' ? 'waist' : product.slot === 'shoes' ? 'foot' : null;

export type Advice = { size: string; /** Smaller or bigger than anything on the chart. */ edge?: 'small' | 'large' };

export function advise(product: Product, measurements: Measurements): Advice | null {
  const measure = measureFor(product);
  const value = measure && measurements[measure];
  if (!measure || !value) return null;
  const rows: readonly (readonly [string, number, number])[] = chart[measure];
  if (value < rows[0][1]) return { size: rows[0][0], edge: 'small' };
  const row = rows.find(([, , to]) => value <= to);
  return row ? { size: row[0] } : { size: rows[rows.length - 1][0], edge: 'large' };
}

/** Half inches are close enough for a chest, but not for a foot. */
export const inches = (cm: number, measure: Measure) => (measure === 'foot' ? Math.round((cm / 2.54) * 10) / 10 : Math.round((cm / 2.54) * 2) / 2);

export function checkMeasurements(saved: unknown): Measurements {
  const kept: Measurements = {};
  if (isObject(saved)) for (const measure of ['chest', 'waist', 'foot'] as const) {
    const value = saved[measure];
    if (typeof value === 'number' && value >= limits[measure][0] && value <= limits[measure][1]) kept[measure] = value;
  }
  return kept;
}

/** The size to start on: the one picked before, then the one that should fit, then a medium, then whatever's left. */
export function sizeFor(product: Product, picked: string | undefined, body: Measurements): string {
  const { sizes } = product;
  if (picked && sizes.includes(picked)) return picked;
  const wishes = [advise(product, body)?.size, 'M', sizes[Math.min(2, sizes.length - 1)], ...sizes].filter(size => size && sizes.includes(size)) as string[];
  return wishes.find(size => inStock(product, size)) ?? wishes[0];
}
