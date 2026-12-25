import { store } from './store.ts';

const whole = new Intl.NumberFormat(store.locale, { style: 'currency', currency: store.currency, minimumFractionDigits: 0, maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat(store.locale, { style: 'currency', currency: store.currency });

/** $45, or $45.50 when there are cents. */
export const money = (amount: number) => (Number.isInteger(amount) ? whole : exact).format(amount);
