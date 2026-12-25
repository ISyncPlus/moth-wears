'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { deliveryPrice, lineKey, subtotal } from '@/lib/bag';
import { newReference, orderText, total, type Customer } from '@/lib/messages';
import { money } from '@/lib/money';
import { needsAddress } from '@/lib/orders';
import { colourOf, find, oneSize, picture } from '@/lib/products';
import { bag } from '@/lib/state';
import { store } from '@/lib/store';
import { Quantity } from '../sheets/Quantity';
import { send, SendButtons, wayOf, Written, type Message } from '../sheets/Send';
import css from './Checkout.module.css';

export function Checkout({ cards }: { cards: boolean }) {
  const lines = bag.use();
  const [way, choose] = useState(store.delivery[0].id);
  const delivery = store.delivery.find(({ id }) => id === way)!;
  const [message, setMessage] = useState<Message | null>(null);
  const [paying, setPaying] = useState(false);
  const [problem, setProblem] = useState('');
  const [sent, setSent] = useState(false);
  const next = useRef<HTMLDivElement>(null);

  // the bag is only known in the browser, so the first draw can't say it's empty
  const [known, know] = useState(false);
  useEffect(() => know(true), []);
  // coming back from the payment page with Back shows this page as it was left
  useEffect(() => {
    const back = (e: PageTransitionEvent) => { if (e.persisted) setPaying(false); };
    addEventListener('pageshow', back);
    return () => removeEventListener('pageshow', back);
  }, []);
  useEffect(() => { if (message) next.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, [message]);

  if (sent) return (
    <div className={css.empty}>
      <p>Thank you. We’ll reply to your message to confirm the order.</p>
      <Link href="/" className="button">Back to the fitting room</Link>
    </div>
  );
  if (!lines.length) return (
    <div className={css.empty} data-waiting={!known || undefined}>
      <p>There’s nothing in your bag yet.</p>
      <Link href="/wardrobe" className="button">See everything we sell</Link>
    </div>
  );

  const fee = deliveryPrice(delivery, lines);
  const sum = total({ lines, delivery });

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const by = wayOf(e);
    const said = new FormData(e.currentTarget);
    const answer = (name: string) => String(said.get(name) ?? '').trim();
    const customer: Customer = { name: answer('name'), email: answer('email'), phone: answer('phone'), address: needsAddress(delivery) ? answer('address') : '', note: answer('note') };
    setProblem('');

    if (by !== 'card') {
      const reference = newReference();
      const written: Message = { way: by, subject: `Order ${reference}`, text: orderText({ reference, lines, delivery, customer }) };
      send(written);
      return setMessage(written);
    }

    setPaying(true);
    try {
      const response = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lines, delivery: delivery.id, customer }) });
      const { url, message: why } = await response.json();
      if (response.ok && url) return location.assign(url);
      setProblem(why ?? 'Something went wrong. Nothing was charged.');
    } catch {
      setProblem('We couldn’t reach the shop. Check your connection and try again. Nothing was charged.');
    }
    setPaying(false);
  };

  return (
    <div className={css.checkout}>
      <section className={css.summary} aria-label="Your order">
        <ul className={css.lines}>
          {lines.map(line => {
            const product = find(line.slug)!;
            const colour = colourOf(product, line.colour);
            return (
              <li key={lineKey(line)}>
                <span className={css.thumb}><img src={picture(product, colour.id)} alt="" /></span>
                <span className={css.what}><strong>{product.name}</strong><span>{colour.name}{line.size !== oneSize && `, ${line.size}`}</span></span>
                <span className={css.end}><strong>{money(product.price * line.quantity)}</strong><Quantity line={line} /></span>
              </li>
            );
          })}
        </ul>
        <dl className={css.sums}>
          <div><dt>Subtotal</dt><dd>{money(subtotal(lines))}</dd></div>
          <div><dt>{delivery.name}</dt><dd>{fee ? money(fee) : 'Free'}</dd></div>
          <div className={css.total}><dt>Total</dt><dd>{money(sum)}</dd></div>
        </dl>
      </section>

      <div ref={next} className={css.side}>
        {message ? (
          <Written message={message}>
            <button type="button" className="button" onClick={() => { bag.set([]); setSent(true); scrollTo({ top: 0 }); }}>I’ve sent it. Empty my bag</button>
            <button type="button" className="button quiet" onClick={() => setMessage(null)}>Change something</button>
          </Written>
        ) : (
          <form className={css.form} onSubmit={submit}>
            <fieldset className={css.ways}>
              <legend>How would you like it?</legend>
              {store.delivery.map(option => (
                <label key={option.id}>
                  <input type="radio" name="delivery" value={option.id} checked={option.id === way} onChange={() => choose(option.id)} />
                  <span><strong>{option.name}</strong>{option.time}</span>
                  <strong>{deliveryPrice(option, lines) ? money(option.price) : 'Free'}</strong>
                </label>
              ))}
            </fieldset>
            <label className="field"><span>Your name</span><input name="name" autoComplete="name" required maxLength={80} /></label>
            <div className={css.pair}>
              <label className="field"><span>Email</span><input name="email" type="email" autoComplete="email" required maxLength={120} /></label>
              <label className="field"><span>Phone number</span><input name="phone" type="tel" autoComplete="tel" required maxLength={30} pattern="[0-9+\(\)\-\s]{6,}" title="Numbers, spaces and + only" /></label>
            </div>
            {needsAddress(delivery) && <label className="field"><span>Address</span><textarea name="address" autoComplete="street-address" required maxLength={300} /></label>}
            <label className="field"><span>Anything we should know? (optional)</span><input name="note" maxLength={400} /></label>

            {problem && <p className="wrong" role="alert">{problem}</p>}
            <div className={css.buttons}>
              {cards && <button type="submit" name="way" value="card" className="button" disabled={paying}>{paying ? 'Opening the payment page' : `Pay ${money(sum)} by card`}</button>}
              <SendButtons quiet={cards} />
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
