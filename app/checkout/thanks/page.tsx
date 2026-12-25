import type { Metadata } from 'next';
import Link from 'next/link';
import { EmptyBag } from '@/components/pages/EmptyBag';
import { Page } from '@/components/pages/Page';
import { checkPayment, takesCards } from '@/lib/paystack';

export const metadata: Metadata = { title: 'Your order', robots: { index: false } };

/** Paystack sends people here after its payment page, whether they paid or not, so we ask Paystack which it was. */
export default async function Thanks({ searchParams }: PageProps<'/checkout/thanks'>) {
  const { reference } = await searchParams;
  const order = typeof reference === 'string' && /^[\w.=-]{4,60}$/.test(reference) ? reference : null;
  let result: Awaited<ReturnType<typeof checkPayment>> | 'unknown' = 'unknown';
  if (order && takesCards()) {
    try { result = await checkPayment(order); } catch (error) { console.error(`Checking ${order}:`, error); }
  }

  if (result === 'paid') return (
    <Page title="It’s yours" lead="Thank you. The payment went through and we’re packing it now.">
      <EmptyBag />
      <p>Your order number is <strong>{order}</strong>. Paystack has emailed you a receipt, and we’ll message you when it’s on the way.</p>
      <p style={{ marginTop: 28 }}><Link href="/" className="button">Back to the fitting room</Link></p>
    </Page>
  );
  if (result === 'waiting') return (
    <Page title="Your bank is thinking" lead="The payment hasn’t finished yet. Give it a minute, then check again. Don’t pay twice.">
      <p style={{ marginTop: 28 }}><a href={`/checkout/thanks?reference=${encodeURIComponent(order!)}`} className="button">Check again</a></p>
    </Page>
  );
  return (
    <Page title={result === 'unpaid' ? 'That payment didn’t go through' : 'We couldn’t check that payment'} lead={result === 'unpaid' ? 'You haven’t been charged for this order. Everything is still in your bag.' : 'If money left your account, don’t pay again. Send us your order number and we’ll look into it.'}>
      {order && <p>Order number: <strong>{order}</strong></p>}
      <p style={{ marginTop: 28, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        <Link href="/checkout" className="button">Back to checkout</Link>
        <Link href="/contact" className="button quiet">Contact us</Link>
      </p>
    </Page>
  );
}
