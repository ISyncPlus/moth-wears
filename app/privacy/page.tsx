import type { Metadata } from 'next';
import Link from 'next/link';
import { Page } from '@/components/pages/Page';
import { takesCards } from '@/lib/paystack';
import { store } from '@/lib/store';

export const metadata: Metadata = { title: 'Privacy', description: 'What this site remembers about you, and who sees it.', alternates: { canonical: '/privacy' } };

export default function Privacy() {
  return (
    <Page title="What we know about you" lead="Not much, and most of it never leaves your phone or computer.">
      <h2>Kept on your own device</h2>
      <ul>
        <li>What’s in your bag.</li>
        <li>What he’s wearing, and the colors and sizes you picked.</li>
        <li>Your measurements, if you gave us any.</li>
        <li>Looks you saved.</li>
      </ul>
      <p>We can’t see any of that. Clear this site’s data in your browser and it’s gone.</p>

      <h2>Sent to us when you order or book</h2>
      <p>Your name, phone number, email, address and what you want. We use them to get your order to you and to answer you, and for nothing else.</p>
      <p>Orders and bookings you send by WhatsApp or email go through those apps, under their own privacy rules.{takesCards() && ' Card payments happen on Paystack’s page. We never see your card number.'}</p>

      <h2>What we don’t do</h2>
      <p>There are no adverts here, no trackers and no cookies that follow you around. We don’t sell your details or hand them to anyone who doesn’t need them to deliver your order.</p>

      <h2>Ask us</h2>
      <p>If you’d like to know what we have about you, or want it deleted, <Link href="/contact" className="link">send {store.name} a message</Link>.</p>
    </Page>
  );
}
