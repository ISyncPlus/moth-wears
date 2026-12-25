import { find, type Product } from './products.ts';
import { store } from './store.ts';
import { isObject } from './check.ts';

export type Line = { slug: string; colour: string; size: string; quantity: number };
export const MOST = 10; // of one thing, in one order

const same = (a: Line, b: Omit<Line, 'quantity'>) => a.slug === b.slug && a.colour === b.colour && a.size === b.size;
export const lineKey = (line: Line) => `${line.slug} ${line.colour} ${line.size}`;
const amount = (n: number) => Math.min(Math.max(Math.round(n), 1), MOST);

export const inStock = (product: Product, size: string) => product.sizes.includes(size) && !product.soldOut?.includes(size);

/** One line of a bag, if it's something the shop still sells. */
export function checkLine(saved: unknown): Line | null {
  if (!isObject(saved)) return null;
  const { slug, colour, size, quantity } = saved;
  const product = typeof slug === 'string' ? find(slug) : undefined;
  if (!product || typeof colour !== 'string' || typeof size !== 'string' || typeof quantity !== 'number' || !Number.isFinite(quantity)) return null;
  if (!product.colours.some(({ id }) => id === colour) || !inStock(product, size) || quantity < 1) return null;
  return { slug: product.slug, colour, size, quantity: amount(quantity) };
}

/** Saved bags and orders sent to the server both pass through here. */
export function checkBag(saved: unknown): Line[] {
  if (!Array.isArray(saved)) return [];
  return saved.slice(0, 100).reduce<Line[]>((lines, item) => {
    const line = checkLine(item);
    return line ? add(lines, line) : lines;
  }, []);
}

/** The newest goes on top. Adding the same thing again raises its number. */
export function add(lines: readonly Line[], line: Line): Line[] {
  const already = lines.find(other => same(other, line));
  if (already) return lines.map(other => (other === already ? { ...other, quantity: amount(other.quantity + line.quantity) } : other));
  return [{ ...line, quantity: amount(line.quantity) }, ...lines];
}

export const change = (lines: readonly Line[], line: Line, quantity: number): Line[] =>
  quantity < 1 ? lines.filter(other => !same(other, line)) : lines.map(other => (same(other, line) ? { ...other, quantity: amount(quantity) } : other));

export const count = (lines: readonly Line[]) => lines.reduce((sum, { quantity }) => sum + quantity, 0);
export const subtotal = (lines: readonly Line[]) => lines.reduce((sum, { slug, quantity }) => sum + (find(slug)?.price ?? 0) * quantity, 0);

export const deliveryBy = (id: string) => store.delivery.find(option => option.id === id);
export const deliveryPrice = (option: { price: number }, lines: readonly Line[]) => (subtotal(lines) >= store.freeDeliveryFrom ? 0 : option.price);
