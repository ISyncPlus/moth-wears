import { deliveryPrice, subtotal, type Line } from './bag.ts';
import { money } from './money.ts';
import { colourOf, find, oneSize, type Product } from './products.ts';
import { store } from './store.ts';

/** How an order or a fitting reaches you when there's no card payment: a ready-written message the customer sends. */
export const canWhatsApp = () => store.whatsapp.replace(/\D/g, '').length >= 8;
export const canEmail = () => store.email.includes('@');

export const whatsAppLink = (text = '') => `https://wa.me/${store.whatsapp.replace(/\D/g, '')}${text && `?text=${encodeURIComponent(text)}`}`;
export const emailLink = (subject = '', text = '') =>
  `mailto:${store.email}${subject && `?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text.replaceAll('\n', '\r\n'))}`}`;

/** Short enough to read out over the phone. No 0, O, 1 or I. */
export function newReference() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return `MOTH-${[...crypto.getRandomValues(new Uint8Array(6))].map(byte => letters[byte % letters.length]).join('')}`;
}

const describe = (product: Product, colour: string, size: string) => [product.name, colourOf(product, colour).name, size === oneSize ? null : `size ${size}`].filter(Boolean).join(', ');
export const lineText = ({ slug, colour, size, quantity }: Line) => {
  const product = find(slug)!;
  return `${quantity} × ${describe(product, colour, size)}: ${money(product.price * quantity)}`;
};

export type Customer = { name: string; email: string; phone: string; address: string; note: string };
export type Order = { reference: string; lines: readonly Line[]; delivery: { id: string; name: string; price: number }; customer: Customer };

export const total = ({ lines, delivery }: Pick<Order, 'lines' | 'delivery'>) => subtotal(lines) + deliveryPrice(delivery, lines);

export function orderText(order: Order) {
  const { reference, lines, delivery, customer } = order;
  const fee = deliveryPrice(delivery, lines);
  return [
    `Hello ${store.name}, I’d like to order:`, '',
    ...lines.map(lineText), '',
    `${delivery.name}: ${fee ? money(fee) : 'free'}`,
    `Total: ${money(total(order))}`, '',
    `Name: ${customer.name}`,
    `Phone: ${customer.phone}`,
    `Email: ${customer.email}`,
    ...(customer.address ? [`Address: ${customer.address}`] : []),
    ...(customer.note ? [`Note: ${customer.note}`] : []),
    `Order: ${reference}`,
  ].join('\n');
}

export type Fitting = { when: string; name: string; phone: string; note: string; pieces: readonly { product: Product; colour: string; size: string }[] };

export function fittingText({ when, name, phone, note, pieces }: Fitting) {
  return [
    `Hello ${store.name}, I’d like to book a fitting.`, '',
    `When: ${when}`,
    `Name: ${name}`,
    `Phone: ${phone}`,
    ...(note ? [`Note: ${note}`] : []),
    ...(pieces.length ? ['', 'Please have these ready:', ...pieces.map(({ product, colour, size }) => `- ${describe(product, colour, size)}`)] : []),
  ].join('\n');
}
