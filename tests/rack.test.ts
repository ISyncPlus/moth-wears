import assert from 'node:assert/strict';
import test from 'node:test';
import { cardsFor, offset, place, stepWidth, xAt, type Glance } from '../lib/arc.ts';
import { camera, type Frame, type View } from '../lib/camera.ts';
import { framesSince, share } from '../lib/motion.ts';
import { flickSpeed, wayTo } from '../lib/rack.ts';

const glance: Glance = { width: 1440, height: 900, time: 0, sx: 0, spread: 1, still: true };
const close = (a: number, b: number, by = 1e-6) => assert.ok(Math.abs(a - b) < by, `${a} is not ${b}`);

test('cards sit at the widths in the brief', () => {
  [0, 0.215, 0.345, 0.432, 0.49, 0.52].forEach((share, a) => close(xAt(a, 1440, 900), share * 1440));
  [0, 0.36, 0.5, 0.56, 0.6, 0.62].forEach((share, a) => close(xAt(a, 390, 844), share * 390));
  close(xAt(1.5, 1000, 700), 280);
  close(stepWidth(820, 1180), 0.36 * 820); // a tablet held upright counts as a phone
});

test('the arc has no end, however many garments are on it', () => {
  assert.equal(cardsFor(5), 10);
  for (let items = 1; items <= 13; items++) {
    const cards = cardsFor(items);
    assert.ok(cards >= 10 && cards % items === 0);
    for (const pos of [-37.25, -1, 0, 0.4, 12.75]) for (let i = 0; i < cards; i++) {
      const a = place(i, pos, cards, glance), b = place(i, pos + cards, cards, glance);
      for (const key of Object.keys(a) as (keyof typeof a)[]) close(a[key], b[key]);
      assert.ok(Math.abs(offset(i, pos, cards)) <= cards / 2);
    }
  }
});

test('the two sides mirror each other', () => {
  const left = place(9, 0, 10, glance), right = place(1, 0, 10, glance);
  close(left.x, -right.x);
  close(left.ry, -right.ry);
  close(left.scale, right.scale);
});

test('the garment he has on hides behind him and the far ones fade out', () => {
  assert.equal(place(0, 0, 10, glance).opacity, 0);
  assert.equal(place(1, 0, 10, glance).opacity, 1);
  close(place(4, 0, 10, glance).opacity, 0.25);
  assert.equal(place(5, 0, 10, glance).opacity, 0);
  assert.equal(place(1, 0, 10, { ...glance, spread: 0 }).opacity, 0); // folded away
});

test('nothing jumps as a card comes out from behind him', () => {
  const before = place(1, 1e-7, 10, glance), after = place(1, -1e-7, 10, glance);
  for (const key of ['x', 'y', 'z', 'ry', 'scale', 'blur', 'opacity'] as const) close(before[key], after[key], 1e-3);
});

test('turning to a garment goes the short way round', () => {
  assert.equal(wayTo(4, 0, 5), -1);
  assert.equal(wayTo(1, 0, 5), 1);
  assert.equal(wayTo(3, 3, 5), 0);
  for (const from of [-11, -3, 0, 7, 102]) for (let item = 0; item < 5; item++) {
    const way = wayTo(item, from, 5);
    assert.ok(Math.abs(way) <= 2);
    assert.equal((((from + way) % 5) + 5) % 5, item);
  }
});

test('a flick is measured over the last tenth of a second', () => {
  assert.equal(flickSpeed([{ x: 0, time: 0 }, { x: 200, time: 100 }], 100), 2);
  assert.equal(flickSpeed([{ x: 0, time: 0 }, { x: 200, time: 100 }], 260), 0); // held still before letting go
  assert.equal(flickSpeed([{ x: 5, time: 0 }], 10), 0);
  assert.ok(flickSpeed([{ x: 0, time: 0 }, { x: 60, time: 57 }], 102) > 0.5); // a slow phone, with too few reports in that time
});

test('a 120 Hz screen covers the same ground as a 60 Hz one', () => {
  close(1 - (1 - share(0.11, 0.5)) ** 2, 0.11);
  assert.equal(framesSince(0, 5000), 3); // back from another browser tab: no leap
  assert.equal(framesSince(10, 0), 0);
});

test('the camera keeps the clothes between the tabs and the buy card', () => {
  const screens: Frame[] = [
    { width: 1440, height: 900, brow: 118, sill: 760 }, { width: 1920, height: 1080, brow: 140, sill: 930 }, { width: 1024, height: 768, brow: 110, sill: 640 },
    { width: 390, height: 844, brow: 215, sill: 626 }, { width: 360, height: 640, brow: 200, sill: 430 }, { width: 820, height: 1180, brow: 290, sill: 980 }, { width: 844, height: 390, brow: 80, sill: 270 },
  ];
  /** The highest top and the lowest hem of each kind of garment, the XL included, in figure units. */
  const garment: Record<View, [number, number]> = { top: [368, 1507], bag: [459, 1427], outer: [373, 1942], head: [50, 361], eyes: [220, 305], bottom: [1096, 2428], shoes: [2222, 2545], look: [56, 2545] };
  for (const frame of screens) for (const [view, [top, bottom]] of Object.entries(garment) as [View, [number, number]][]) {
    const { scale, x, y, room } = camera(view, frame);
    const where = `${view} at ${frame.width}x${frame.height}`;
    assert.ok(scale > 0 && room >= 1, where);
    close(x + 540 * scale, frame.width / 2); // in the middle
    assert.ok(y + bottom * scale <= frame.sill + 1, `${where}: hidden by the card`);
    assert.ok(y + top * scale >= frame.brow - 20 || view === 'bottom', `${where}: hidden by the tabs`);
    if (view === 'bottom') assert.ok(y + 440 * scale <= 0.5 && y + top * scale > 0, `${where}: his chin shows`);
  }
});
