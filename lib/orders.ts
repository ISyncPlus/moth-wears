import { checkBag, deliveryBy, type Line } from './bag.ts';
import { isObject } from './check.ts';
import type { Customer, Order } from './messages.ts';

const text = (value: unknown, most: number) => (typeof value === 'string' ? value.trim().slice(0, most) : '');

/**
 * Reads an order that came in over the internet. Nothing in it is trusted: only what was picked is kept,
 * and the prices always come from lib/products.ts. Returns a sentence for the customer if something's missing.
 */
export function readOrder(sent: unknown, reference: string): Order | string {
  if (!isObject(sent)) return 'We couldn’t read that order. Please try again.';
  const lines: Line[] = checkBag(sent.lines);
  if (!lines.length) return 'Your bag is empty, or what was in it has sold out.';
  const delivery = deliveryBy(text(sent.delivery, 40));
  if (!delivery) return 'Please choose how you’d like to get it.';

  const details = isObject(sent.customer) ? sent.customer : {};
  const customer: Customer = { name: text(details.name, 80), email: text(details.email, 120), phone: text(details.phone, 30), address: text(details.address, 300), note: text(details.note, 400) };
  if (!customer.name) return 'Please tell us your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) return 'That email address doesn’t look right.';
  if (customer.phone.replace(/\D/g, '').length < 6) return 'That phone number looks too short.';
  if (needsAddress(delivery) && !customer.address) return 'Please add an address for the delivery.';
  return { reference, lines, delivery, customer: needsAddress(delivery) ? customer : { ...customer, address: '' } };
}

/** Everything except picking it up yourself. */
export const needsAddress = ({ id }: { id: string }) => id !== 'collect';
