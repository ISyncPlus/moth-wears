import assert from 'node:assert/strict';
import test from 'node:test';
import { CARDS, ITEMS, mod, offset, place, stepWidth, xAt, type View } from '../lib/arc.ts';
import { framesSince, share } from '../lib/motion.ts';
import { flickSpeed } from '../lib/rack.ts';
import { firstSize, items, rail, sizes, store } from '../lib/store.ts';

const view: View = { width: 1440, height: 900, time: 0, sx: 0, intro: 1, still: true };
const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not ${b}`);

test('cards sit at the widths in the brief', () => {
  [0, 0.215, 0.345, 0.432, 0.49, 0.52].forEach((share, a) => close(xAt(a, 1440, 900), share * 1440));
  [0, 0.36, 0.5, 0.56, 0.6, 0.62].forEach((share, a) => close(xAt(a, 390, 844), share * 390));
  close(xAt(1.5, 1000, 700), 280);
  close(stepWidth(1440, 900), 0.215 * 1440);
  close(stepWidth(820, 1180), 0.36 * 820); // a tablet held upright counts as a phone
});

test('the arc has no end: ten cards on is the same picture', () => {
  for (const pos of [-37.25, -1, 0, 0.4, 12.75]) for (let i = 0; i < CARDS; i++) {
    const a = place(i, pos, view), b = place(i, pos + CARDS, view);
    for (const key of Object.keys(a) as (keyof typeof a)[]) close(a[key], b[key]);
    assert.ok(offset(i, pos) >= -5 && offset(i, pos) < 5);
  }
});

test('the two sides mirror each other', () => {
  const left = place(9, 0, view), right = place(1, 0, view);
  close(left.x, -right.x);
  close(left.ry, -right.ry);
  close(left.scale, right.scale);
});

test('the worn garment hides behind the model and the far ones fade out', () => {
  assert.equal(place(0, 0, view).opacity, 0);
  assert.equal(place(0, 0, view).layer, 1);
  assert.equal(place(1, 0, view).opacity, 1);
  close(place(4, 0, view).opacity, 0.25);
  assert.equal(place(5, 0, view).opacity, 0);
});

test('nothing jumps as a card comes out from behind the model', () => {
  const before = place(1, 1e-7, view), after = place(1, -1e-7, view);
  for (const key of ['x', 'y', 'z', 'ry', 'scale', 'blur', 'opacity'] as const) assert.ok(Math.abs(before[key] - after[key]) < 1e-3, key);
});

test('a flick is measured over the last tenth of a second', () => {
  assert.equal(flickSpeed([{ x: 0, time: 0 }, { x: 200, time: 100 }], 100), 2);
  assert.equal(flickSpeed([{ x: 0, time: 0 }, { x: 200, time: 100 }], 260), 0); // held still before letting go
  assert.equal(flickSpeed([{ x: 5, time: 0 }], 10), 0);
});

test('a 120 Hz screen covers the same ground as a 60 Hz one', () => {
  const half = share(0.11, 0.5);
  close(1 - (1 - half) ** 2, 0.11);
  assert.equal(framesSince(0, 5000), 3); // back from another tab: no leap
  assert.equal(framesSince(10, 0), 0);
});

test('the shop file hangs together', () => {
  assert.equal(items.length, ITEMS);
  assert.deepEqual(items.map(item => item.look).sort(), [0, 1, 2, 3, 4]);
  for (const item of items) {
    assert.ok(item.name && Number.isInteger(item.price) && item.price > 0);
    assert.equal(new Set(item.colours.map(([name]) => name)).size, item.colours.length);
    for (const [, hex] of item.colours) assert.match(hex, /^#[0-9a-f]{6}$/);
  }
  assert.ok(sizes.includes(firstSize));
  assert.ok(store.name.length > 0);
  assert.equal(rail[0].href, '/');
  assert.equal(mod(-1, 5), 4);
});
