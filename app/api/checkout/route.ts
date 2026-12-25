import { newReference } from '@/lib/messages';
import { readOrder } from '@/lib/orders';
import { startPayment, takesCards } from '@/lib/paystack';
import { site } from '@/lib/store';

/** Takes an order from the checkout page, works out the price again, and hands back a payment page. */
export async function POST(request: Request) {
  const sorry = (message: string, status: number) => Response.json({ message }, { status });
  if (!takesCards()) return sorry('This shop doesn’t take cards yet.', 503);

  const body = await request.text().catch(() => '');
  if (body.length > 20_000) return sorry('That order is too big to send in one go.', 413);
  let sent: unknown = null;
  try { sent = JSON.parse(body); } catch { /* readOrder answers this */ }

  const order = readOrder(sent, newReference());
  if (typeof order === 'string') return sorry(order, 400);
  try {
    // come back to the address the customer is on, unless the site has a fixed one
    const shop = process.env.NEXT_PUBLIC_SITE_URL ? site : request.headers.get('origin') ?? site;
    return Response.json({ url: await startPayment(order, shop) });
  } catch (error) {
    console.error(`Order ${order.reference}:`, error);
    return sorry('We couldn’t reach the payment page. Nothing was charged. Please try again in a minute.', 502);
  }
}
