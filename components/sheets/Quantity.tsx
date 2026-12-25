import { change, MOST, type Line } from '@/lib/bag';
import { find } from '@/lib/products';
import { bag } from '@/lib/state';
import { icons } from '../house/icons';
import css from './Quantity.module.css';

export function Quantity({ line }: { line: Line }) {
  const { name } = find(line.slug)!;
  const set = (quantity: number) => bag.set(lines => change(lines, line, quantity));
  return (
    <div className={css.quantity} role="group" aria-label={`How many: ${name}`}>
      <button type="button" aria-label={line.quantity > 1 ? 'One less' : 'Remove'} onClick={() => set(line.quantity - 1)}>{icons.minus}</button>
      <span aria-live="polite">{line.quantity}</span>
      <button type="button" aria-label="One more" disabled={line.quantity >= MOST} onClick={() => set(line.quantity + 1)}>{icons.plus}</button>
    </div>
  );
}
