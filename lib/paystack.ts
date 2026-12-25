import 'server-only';
import { deliveryPrice } from './bag.ts';
import { lineText, total, type Order } from './messages.ts';
import { store } from './store.ts';

/** Card payments. They switch on by themselves once PAYSTACK_SECRET_KEY is in .env.local. The key never leaves the server. */
const key = () => process.env.PAYSTACK_SECRET_KEY?.trim() ?? '';
export const takesCards = () => key().startsWith('sk_');

/** Paystack counts in kobo, cents and pesewas. */
const inCents = (amount: number) => Math.round(amount * 100);

async function ask(path: string, body?: object) {
  const response = await fetch(`https://api.paystack.co${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${key()}`, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
    cache: 'no-store',
    signal: AbortSignal.timeout(15_000),
  });
  const answer = await response.json().catch(() => null);
  if (!response.ok || !answer?.status) throw new Error(`Paystack said: ${answer?.message ?? response.status}`);
  return answer.data;
}

/** Starts a payment and returns the address of Paystack's own payment page. */
export async function startPayment(order: Order, shop: string): Promise<string> {
  const { customer, delivery, lines, reference } = order;
  const field = (display_name: string, value: string) => ({ display_name, variable_name: display_name.toLowerCase().replaceAll(' ', '_'), value });
  const data = await ask('/transaction/initialize', {
    email: customer.email,
    amount: String(inCents(total(order))),
    currency: store.currency,
    reference,
    callback_url: `${shop}/checkout/thanks`,
    metadata: JSON.stringify({
      cancel_action: `${shop}/checkout`,
      due: inCents(total(order)),
      // these show up next to the payment in your Paystack dashboard: it's your order sheet
      custom_fields: [
        field('Order', lines.map(lineText).join(' | ')),
        field('Delivery', `${delivery.name}${deliveryPrice(delivery, lines) ? '' : ' (free)'}`),
        field('Name', customer.name),
        field('Phone', customer.phone),
        ...(customer.address ? [field('Address', customer.address)] : []),
        ...(customer.note ? [field('Note', customer.note)] : []),
      ],
    }),
  });
  if (typeof data?.authorization_url !== 'string') throw new Error('Paystack sent no payment page');
  return data.authorization_url;
}

/** Asks Paystack, not the customer, whether the money arrived. */
export async function checkPayment(reference: string): Promise<'paid' | 'waiting' | 'unpaid'> {
  const data = await ask(`/transaction/verify/${encodeURIComponent(reference)}`);
  const metadata = typeof data.metadata === 'string' ? JSON.parse(data.metadata || '{}') : data.metadata;
  if (data.status === 'success') return data.currency === store.currency && data.amount >= Number(metadata?.due ?? Infinity) ? 'paid' : 'unpaid';
  return ['ongoing', 'pending', 'processing', 'queued'].includes(data.status) ? 'waiting' : 'unpaid';
}
