import type { Metadata } from 'next';
import Link from 'next/link';
import { Foot } from '@/components/pages/Page';
import { Wander } from '@/components/pages/Wander';
import { money } from '@/lib/money';
import { tryOn } from '@/lib/places';
import { inTab, picture, products, tabs } from '@/lib/products';
import css from './wardrobe.module.css';

export const metadata: Metadata = { title: 'Everything we sell', description: `All ${products.length} pieces, room by room. Pick one and he’ll put it on.`, alternates: { canonical: '/wardrobe' } };

export default function Wardrobe() {
  return (
    <main id="main" className={css.page}>
      <h1>Everything in the house</h1>
      <p className={css.lead}>{products.length} things, {tabs.length} rooms. Pick one and he’ll put it on.</p>
      {tabs.map(({ id, name, room, place }) => (
        <section key={id} id={id} className={css.room} data-room={room} aria-labelledby={`${id}-title`}>
          <h2 id={`${id}-title`}>{name}, {place}</h2>
          <ul className={css.grid}>
            {inTab(id).map((product, i) => (
              <li key={product.slug}>
                <Link href={tryOn(product.slug)} className={css.card}>
                  <img src={picture(product, product.colours[0].id)} alt="" loading={id === 'tops' ? 'eager' : 'lazy'} fetchPriority={id === 'tops' && i < 3 ? 'high' : 'auto'} />
                  <span className={css.name}>{product.name}</span>
                  <span className={css.row}>
                    <strong>{money(product.price)}</strong>
                    <span className={css.dots}>
                      <span className="sr-only">in {product.colours.length} colors</span>
                      {product.colours.map(colour => <i key={colour.id} style={{ background: colour.dot }} />)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <div className={`${css.foot} smoke`}><Foot /></div>
      <Wander />
    </main>
  );
}
