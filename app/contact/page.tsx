import type { Metadata } from 'next';
import { OpenSheet } from '@/components/pages/OpenSheet';
import { Page } from '@/components/pages/Page';
import { canEmail, canWhatsApp, emailLink, whatsAppLink } from '@/lib/messages';
import { store } from '@/lib/store';
import css from './contact.module.css';

export const metadata: Metadata = { title: 'Contact', description: 'How to reach us.', alternates: { canonical: '/contact' } };

export default function Contact() {
  const ways = [
    { name: 'WhatsApp', value: canWhatsApp() ? `+${store.whatsapp.replace(/\D/g, '')}` : '', href: whatsAppLink(), setting: 'whatsapp' },
    { name: 'Email', value: canEmail() ? store.email : '', href: emailLink(), setting: 'email' },
    { name: 'Instagram', value: store.instagram && `@${store.instagram.replace(/^@/, '')}`, href: `https://www.instagram.com/${store.instagram.replace(/^@/, '')}`, setting: 'instagram' },
    { name: 'Address', value: store.address, href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.address)}`, setting: 'address' },
  ];
  const missing = ways.filter(({ value }) => !value);
  return (
    <Page title="Knock, or send a message" lead="A person reads everything that comes in. The moth is not involved.">
      {missing.length < ways.length ? (
        <ul className={css.ways}>
          {ways.filter(({ value }) => value).map(({ name, value, href }) => (
            <li key={name}><a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener"><span>{name}</span><strong>{value}</strong></a></li>
          ))}
        </ul>
      ) : process.env.NODE_ENV === 'production' && <p>Our contact details will be here soon.</p>}

      {/* only you see this, while you're working on the shop with npm run dev */}
      {process.env.NODE_ENV !== 'production' && missing.length > 0 && (
        <p className={css.todo}>Still to fill in, in <code>lib/store.ts</code>: {missing.map(({ setting }) => setting).join(', ')}. Customers don’t see this note.</p>
      )}

      <h2>Try it on in person</h2>
      <p>Pick a day, tell us what you’d like to try, and we’ll have it ready in your size.</p>
      <p style={{ marginTop: 20 }}><OpenSheet name="fitting">Book a fitting</OpenSheet></p>
    </Page>
  );
}
