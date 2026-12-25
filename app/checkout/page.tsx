import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Checkout } from '@/components/pages/Checkout';
import { Page } from '@/components/pages/Page';
import { takesCards } from '@/lib/paystack';

export const metadata: Metadata = { title: 'Check out', robots: { index: false } };

export default async function CheckoutPage() {
  await connection(); // look at the settings on every visit, so adding a payment key doesn't need a new build
  return <Page title="Check out" shape="wide"><Checkout cards={takesCards()} /></Page>;
}
