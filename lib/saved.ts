import { checkLook, colourPicked, pieces, type Look } from './look.ts';

/** Looks put aside for later, newest first. */
const MOST = 12;
export const checkLooks = (saved: unknown): Look[] => (Array.isArray(saved) ? saved.slice(0, MOST).map(checkLook) : []);

const summary = (now: Look) => [now.tuck, ...pieces(now).map(product => [product.slug, colourPicked(now, product).id, now.picks[product.slug]?.size])].join(' ');
export const sameLook = (a: Look, b: Look) => summary(a) === summary(b);

/** Only what he has on: the other colors you tried don't belong to this look. */
export const keepLook = (looks: readonly Look[], now: Look): Look[] => [
  { on: now.on, tuck: now.tuck, picks: Object.fromEntries(pieces(now).flatMap(({ slug }) => (now.picks[slug] ? [[slug, now.picks[slug]]] : []))) },
  ...looks.filter(look => !sameLook(look, now)),
].slice(0, MOST);

/** Everything in a saved look goes back on, in the colors it was saved in. */
export const wearAgain = (now: Look, saved: Look): Look => ({ on: saved.on, tuck: saved.tuck, picks: { ...now.picks, ...saved.picks } });
