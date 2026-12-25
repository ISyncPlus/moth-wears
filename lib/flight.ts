import { calm } from './motion.ts';
import { flight, mothIsHome } from './state.ts';

export const FLIGHT = 1250; // ms
let home: ReturnType<typeof setTimeout>;

/** Something good went into the bag, so the moth leaves the lamp and goes after it. `start` is used when the lamp isn't on the page. */
export function flyToBag(start: Element) {
  const bag = [...document.querySelectorAll('[data-bag]')].map(button => button.getBoundingClientRect()).find(({ width }) => width > 0);
  if (calm() || !bag) return;
  const lamp = document.getElementById('lamp');
  flight.set({ from: (lamp ?? start).getBoundingClientRect(), to: bag });
  if (!lamp) return;
  mothIsHome.set(false);
  clearTimeout(home);
  home = setTimeout(() => mothIsHome.set(true), FLIGHT + 900); // it always goes back to the light
}

/** Up and over in a wide, wobbly curve. Each point is where the middle of the moth goes. */
export function path(from: DOMRect, to: DOMRect, steps = 28) {
  const ax = from.left + from.width / 2, ay = from.top + from.height / 2;
  const bx = to.left + to.width / 2, by = to.top + to.height / 2;
  const reach = Math.hypot(bx - ax, by - ay);
  // the control point sits above the straight line, so it lifts off before it comes down
  const cx = ax + (bx - ax) * 0.35, cy = Math.min(ay, by) - Math.max(60, reach * 0.22);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps, u = 1 - t, wobble = Math.sin(t * Math.PI) * Math.min(26, reach * 0.05);
    const x = u * u * ax + 2 * u * t * cx + t * t * bx + Math.sin(t * 19) * wobble;
    const y = u * u * ay + 2 * u * t * cy + t * t * by + Math.cos(t * 15) * wobble;
    return { x, y, turn: Math.sin(t * 17) * 22 * Math.sin(t * Math.PI) };
  });
}
