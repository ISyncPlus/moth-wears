/**
 * The shop's own details. Products live in lib/products.ts.
 * PLACEHOLDER marks a value only you can fill in. README.md explains each one, step by step.
 */
export const store = {
  name: 'Man of the House',
  short: 'MOTH',
  line: 'Moths only go for good clothes.',
  description: 'A menswear shop you can walk around in. Pick something up and the man of the house tries it on.',

  /** PLACEHOLDER. Country code first, digits only, like '2348012345678'. Orders and fittings are sent here. */
  whatsapp: '',
  /** PLACEHOLDER. Like 'hello@yourshop.com'. */
  email: '',
  /** PLACEHOLDER. The name only, without the @. */
  instagram: '',
  /** PLACEHOLDER. Where fittings happen, like '12 Example Street, Lagos'. */
  address: '',

  /** Prices are shown and charged in this. For naira: currency 'NGN', locale 'en-NG', then change the prices too. */
  currency: 'USD',
  locale: 'en-US',

  /** Sample delivery prices. Change them to yours. */
  delivery: [
    { id: 'door', name: 'To your door', time: '2 to 4 working days', price: 10 },
    { id: 'collect', name: 'I’ll collect it', time: 'Ready the next working day', price: 0 },
  ],
  /** Orders from this amount are delivered free. Use Infinity to turn that off. */
  freeDeliveryFrom: 250,
  returnDays: 14,

  /** Sample opening hours for fittings. Days count from Sunday, which is 0. */
  fittings: { days: [2, 3, 4, 5, 6], from: 10, to: 18, minutes: 45, aheadDays: 21 },

  /** What he has on when somebody first walks in. */
  firstLook: { top: 'sofa-sweatshirt', bottom: 'workbench-jean', shoes: 'driveway-trainer' },
};

/** The address of the live site, without a slash at the end. Set NEXT_PUBLIC_SITE_URL once you have one. */
export const site = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://127.0.0.1:3000')
).replace(/\/+$/, '');
