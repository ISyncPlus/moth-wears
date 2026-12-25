import type { Metadata } from 'next';
import { Page } from '@/components/pages/Page';
import { money } from '@/lib/money';
import { store } from '@/lib/store';
import css from './delivery.module.css';

export const metadata: Metadata = { title: 'Delivery and returns', description: 'What delivery costs, how long it takes, and how to send something back.', alternates: { canonical: '/delivery' } };

export default function Delivery() {
  const free = Number.isFinite(store.freeDeliveryFrom);
  return (
    <Page title="Delivery and returns" lead={free ? `Orders from ${money(store.freeDeliveryFrom)} are delivered free. Everything can come back within ${store.returnDays} days.` : `Everything can come back within ${store.returnDays} days.`}>
      <ul className={css.options}>
        {store.delivery.map(({ id, name, time, price }) => (
          <li key={id}><strong>{name}</strong><span>{time}</span><strong>{price ? money(price) : 'Free'}</strong></li>
        ))}
      </ul>

      <h2>Sending something back</h2>
      <p>You have {store.returnDays} days from the day it arrives. It needs to be unworn, unwashed and still have its labels on. Trying it on at home is fine. Going dancing in it isn’t.</p>
      <ul>
        <li>Send us a message with your order number and what’s coming back.</li>
        <li>We’ll reply with where to send it.</li>
        <li>Your money goes back the way it came, within 5 working days of the parcel reaching us.</li>
      </ul>

      <h2>Swapping a size</h2>
      <p>Tell us the size you need and we’ll put it aside while the other one is on its way back.</p>

      <h2>If something’s wrong with it</h2>
      <p>If it arrives damaged, or it’s not what you ordered, send us a photo. We’ll replace it or refund it, and we’ll pay for the post.</p>
    </Page>
  );
}
