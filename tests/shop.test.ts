import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { add, change, checkBag, count, deliveryPrice, subtotal, type Line } from '../lib/bag.ts';
import { layersOf, type Outfit } from '../lib/figure.ts';
import { advise, chart, checkMeasurements, sizeFor } from '../lib/fit.ts';
import { calendarFile, openDays, openTimes } from '../lib/fittings.ts';
import { checkLook, firstLook, outfitOf, pick, pieces, takeOff, wear } from '../lib/look.ts';
import { fittingText, newReference, orderText, total, whatsAppLink } from '../lib/messages.ts';
import { money } from '../lib/money.ts';
import { readOrder } from '../lib/orders.ts';
import { inFittingRoom, roomAt, tabAt, viewAt } from '../lib/places.ts';
import { find, inTab, picture, products, tabs, type Slot } from '../lib/products.ts';
import { checkLooks, keepLook, sameLook, wearAgain } from '../lib/saved.ts';
import { store } from '../lib/store.ts';

const file = (address: string) => existsSync(new URL(`../public${address}`, import.meta.url));
const line = (slug: string, more: Partial<Line> = {}): Line => {
  const product = find(slug)!;
  return { slug, colour: product.colours[0].id, size: product.sizes[0], quantity: 1, ...more };
};

// ── the clothes ──

test('every product is complete, and every color of it has both its pictures', () => {
  assert.equal(new Set(products.map(({ slug }) => slug)).size, products.length);
  for (const { slug, name, price, says, fabric, fit, care, colours, sizes, soldOut = [], tab } of products) {
    assert.ok(name && says && fabric && fit && care && price > 0, slug);
    assert.ok(tabs.some(({ id }) => id === tab), slug);
    assert.ok(colours.length && sizes.length && soldOut.every(size => sizes.includes(size)), slug);
    assert.equal(new Set(colours.map(({ id }) => id)).size, colours.length, slug);
    for (const { id } of colours) assert.ok(file(picture(find(slug)!, id)), picture(find(slug)!, id));
  }
  for (const { id, room } of tabs) assert.ok(inTab(id).length > 0 && file(`/look/rooms/${room}.webp`), id);
});

test('every outfit he can wear has all its pictures', () => {
  const inSlot = (slot: Slot) => products.filter(product => product.slot === slot);
  const seen = new Set<string>();
  const draw = (outfit: Outfit) => {
    const layers = layersOf(outfit);
    assert.equal(new Set(layers.map(({ key }) => key)).size, layers.length);
    layers.forEach(({ src }) => seen.add(src));
  };
  for (const product of products) for (const { id } of product.colours) for (const size of product.sizes) for (const tucked of [false, true]) {
    const base: Outfit = { tucked, top: { slug: 'breakfast-tee', colour: 'white' }, bottom: { slug: 'workbench-jean', colour: 'indigo' }, shoes: { slug: 'driveway-trainer', colour: 'white' } };
    draw({ ...base, [product.slot]: { slug: product.slug, colour: id, size } });
  }
  // and everything at once
  for (const top of inSlot('top')) for (const outer of inSlot('outer')) for (const head of inSlot('head')) for (const size of ['S', 'XL'])
    draw({ tucked: false, ...Object.fromEntries([top, outer, head, find('letterbox-bag')!, find('blinds')!, find('patio-short')!, find('veranda-slide')!].map(product => [product.slot, { slug: product.slug, colour: product.colours[0].id, size }])) });
  for (const src of seen) assert.ok(file(src), src);
});

test('every size of the clothes is its own photo of him, not the medium stretched', () => {
  const fits = products.filter(({ sizes }) => sizes.includes('XL'));
  assert.equal(fits.length, 15);
  for (const product of fits) {
    const photos = product.sizes.map(size => layersOf(outfitOf(pick(wear(firstLook, product), product, { size }), 'look')).find(({ slug, skin }) => slug === product.slug && !skin)!);
    assert.equal(new Set(photos.map(({ src }) => src)).size, product.sizes.length, product.slug);
    assert.equal(new Set(photos.map(({ box }) => box.join())).size, product.sizes.length, product.slug);
    const [small, medium, large, extraLarge] = photos.map(({ box: [, y, , height] }) => y + height); // where it ends
    assert.ok(small < medium && medium < large && large < extraLarge, `${product.slug}: ${[small, medium, large, extraLarge]}`);
  }
  // the size that should fit you is the one he tries on, until you pick another
  const tee = find('breakfast-tee')!;
  assert.equal(outfitOf(wear(firstLook, tee), 'top', { chest: 115 }).top?.size, 'XL');
  assert.equal(outfitOf(pick(wear(firstLook, tee), tee, { size: 'S' }), 'top', { chest: 115 }).top?.size, 'S');
  assert.equal(outfitOf(wear(firstLook, tee), 'top').top?.size, 'M');
});

test('something new on the rack works before it has any measurements', () => {
  const [layer] = layersOf({ tucked: false, top: { slug: 'brand-new', colour: 'red', size: 'XL' } }).filter(({ slug, skin }) => slug === 'brand-new' && !skin);
  assert.deepEqual([layer.src, layer.box, layer.window], ['/look/wear/brand-new-red.webp', [0, 0, 1080, 2598], undefined]);
});

test('a hat hides his hair, long sleeves hide his arms, long trousers hide his legs', () => {
  const sources = (outfit: Outfit) => layersOf(outfit).map(({ src, z }) => `${z} ${src}`);
  const plain = outfitOf(wear(firstLook, find('breakfast-tee')!), 'look');
  assert.ok(sources(plain).some(src => src.endsWith('hair.webp')) && sources(plain).some(src => src.startsWith('70 ')));
  const wrapped = outfitOf(wear(wear(firstLook, find('hallway-overcoat')!), find('loft-beanie')!), 'look');
  assert.ok(!sources(wrapped).some(src => src.endsWith('hair.webp')) && !sources(wrapped).some(src => src.startsWith('70 ')));
  // small trousers stop higher, so more of his ankles shows
  const legs = (size: string) => Number(layersOf({ tucked: false, bottom: { slug: 'garden-chino', colour: 'khaki', size } }).find(({ z }) => z === 30)!.window!.split(',')[4].split(' ')[1].slice(0, -1));
  assert.ok(legs('S') < legs('M') && legs('M') < legs('XL'));
});

// ── what he has on ──

test('jackets come off while you choose what goes under them', () => {
  const now = wear(firstLook, find('attic-puffer')!);
  assert.equal(outfitOf(now, 'top').outer, undefined);
  assert.equal(outfitOf(now, 'bottom').outer, undefined);
  assert.equal(outfitOf(now, 'look').outer?.slug, 'attic-puffer');
});

test('tops tuck in for the trousers, unless you say otherwise', () => {
  const tee = wear(firstLook, find('breakfast-tee')!);
  assert.equal(outfitOf(tee, 'top').tucked, false);
  assert.equal(outfitOf(tee, 'bottom').tucked, true);
  assert.equal(outfitOf({ ...tee, tuck: false }, 'bottom').tucked, false);
  assert.equal(outfitOf({ ...tee, tuck: true }, 'top').tucked, true);
  assert.equal(outfitOf({ ...firstLook, tuck: true }, 'top').tucked, false); // nobody tucks in a sweatshirt
});

test('he never loses his trousers', () => {
  assert.equal(takeOff(firstLook, 'bottom'), firstLook);
  assert.equal(takeOff(wear(firstLook, find('blinds')!), 'eyes').on.eyes, null);
});

test('a saved look survives, and rubbish in storage does no harm', () => {
  const now = pick(wear(firstLook, find('letterbox-bag')!), find('letterbox-bag')!, { colour: 'olive' });
  assert.deepEqual(checkLook(JSON.parse(JSON.stringify(now))), now);
  assert.deepEqual(checkLook(null), firstLook);
  assert.deepEqual(checkLook({ on: { top: 'workbench-jean', bottom: 7, head: 'nothing' }, picks: { 'letterbox-bag': { colour: 'plaid', size: 'XXL' }, gone: {} }, tuck: 'yes' }), { ...firstLook, picks: { 'letterbox-bag': {} } });
  const kept = keepLook(keepLook([], now), now);
  assert.equal(kept.length, 1);
  assert.ok(sameLook(kept[0], now));
  assert.ok(sameLook(wearAgain(firstLook, checkLooks(JSON.parse(JSON.stringify(kept)))[0]), now));
  assert.deepEqual(checkLooks('nope'), []);
});

// ── the bag ──

test('adding, changing and removing', () => {
  let lines = add(add([], line('blinds')), line('patio-short'));
  lines = add(lines, line('blinds'));
  assert.deepEqual(lines.map(({ slug, quantity }) => [slug, quantity]), [['patio-short', 1], ['blinds', 2]]);
  lines = add(lines, line('patio-short', { size: 'L' })); // another size is another line
  assert.equal(lines.length, 3);
  assert.equal(count(lines), 4);
  assert.equal(subtotal(lines), 65 + 65 + 85 * 2);
  assert.equal(change(lines, line('blinds'), 99).find(({ slug }) => slug === 'blinds')!.quantity, 10);
  assert.equal(change(lines, line('blinds'), 0).length, 2);
});

test('a bag from storage or from the internet only keeps what the shop sells', () => {
  const good = line('hallway-overcoat', { size: 'L', quantity: 2 });
  assert.deepEqual(checkBag([good, { ...good, price: 1 }, { ...good, colour: 'pink' }, { ...good, size: '99' }, { ...good, quantity: -1 }, { ...good, quantity: 'lots' }, null, 'x', { slug: '__proto__' }]), [{ ...good, quantity: 4 }]);
  assert.deepEqual(checkBag({}), []);
});

test('delivery is free once the order is big enough', () => {
  const [door] = store.delivery;
  assert.equal(deliveryPrice(door, [line('loft-beanie')]), door.price);
  assert.equal(deliveryPrice(door, [line('hallway-overcoat')]), 0);
});

// ── ordering ──

const customer = { name: ' Ada Obi ', email: 'ada@example.com', phone: '+234 801 234 5678', address: '1 Example Close', note: '' };

test('an order is priced by the shop, not by the customer', () => {
  const order = readOrder({ lines: [{ ...line('blinds'), price: 0.01 }], delivery: 'door', customer, total: 0 }, 'MOTH-TEST');
  assert.ok(typeof order !== 'string');
  assert.equal(total(order), 85 + 10);
  assert.equal(order.customer.name, 'Ada Obi');
  assert.match(orderText(order), /1 × Blinds, Black: \$85\n\nTo your door: \$10\nTotal: \$95/);
});

test('an order with something missing gets a plain answer', () => {
  const lines = [line('blinds')];
  for (const [sent, answer] of [
    [null, /couldn’t read/], [{ lines: [], delivery: 'door', customer }, /empty/], [{ lines, delivery: 'pigeon', customer }, /how you’d like/],
    [{ lines, delivery: 'door' }, /name/], [{ lines, delivery: 'door', customer: { ...customer, email: 'ada' } }, /email/],
    [{ lines, delivery: 'door', customer: { ...customer, phone: '12' } }, /phone/], [{ lines, delivery: 'door', customer: { ...customer, address: '' } }, /address/],
  ] as const) assert.match(readOrder(sent, 'MOTH-TEST') as string, answer);
  assert.ok(typeof readOrder({ lines, delivery: 'collect', customer: { ...customer, address: '' } }, 'MOTH-TEST') !== 'string');
});

test('messages and references', () => {
  assert.match(newReference(), /^MOTH-[A-HJ-NP-Z2-9]{6}$/);
  assert.notEqual(newReference(), newReference());
  assert.match(whatsAppLink('a & b\nc'), /\?text=a%20%26%20b%0Ac$/);
  assert.match(fittingText({ when: 'Saturday', name: 'Ada', phone: '123456', note: '', pieces: [{ product: find('stair-runner')!, colour: 'navy', size: '43' }] }), /- Stair Runner, Navy, size 43$/);
  assert.equal(money(45), '$45');
  assert.equal(money(45.5), '$45.50');
});

// ── sizes ──

test('the size guide has no holes, and the advice follows it', () => {
  const tee = find('breakfast-tee')!, shoe = find('stair-runner')!;
  for (const rows of Object.values(chart)) rows.forEach(([, from, to], i) => assert.ok(from < to && (i === 0 || from > rows[i - 1][2])));
  for (let chest = 70; chest <= 160; chest += 0.5) assert.ok(advise(tee, { chest })!.size);
  assert.deepEqual(advise(tee, { chest: 97.5 }), { size: 'M' }); // between two sizes: the bigger one
  assert.deepEqual(advise(tee, { chest: 80 }), { size: 'S', edge: 'small' });
  assert.deepEqual(advise(tee, { chest: 140 }), { size: 'XL', edge: 'large' });
  assert.equal(advise(shoe, { chest: 100 }), null);
  assert.equal(sizeFor(shoe, undefined, { foot: 27 }), '43');
  assert.equal(sizeFor(shoe, '45', { foot: 27 }), '45'); // a size you picked yourself wins
  assert.equal(sizeFor(find('blinds')!, undefined, {}), 'One size');
  assert.equal(sizeFor({ ...tee, soldOut: ['M'] }, undefined, {}), 'L'); // never start on a size that's gone
  assert.equal(sizeFor({ ...tee, soldOut: tee.sizes }, undefined, { chest: 112 }), 'XL');
  assert.deepEqual(checkMeasurements({ chest: 100, waist: 9, foot: '27', extra: 1 }), { chest: 100 });
});

// ── fittings ──

test('fittings are on open days, inside opening hours', () => {
  const friday = new Date(2026, 11, 25, 23, 30);
  const days = openDays(friday);
  assert.equal(days[0].getDate(), 26);
  assert.ok(days.every(day => (store.fittings.days as readonly number[]).includes(day.getDay())));
  assert.equal(openTimes[0], '10:00');
  assert.equal(openTimes.at(-1), '16:45');
});

test('the calendar file is one a calendar will open', () => {
  const text = calendarFile({ day: '2026-12-26', time: '10:45', text: 'Name: Ada\nNote: long sleeves, please; ' + 'and a hat '.repeat(12), now: new Date(Date.UTC(2026, 11, 25, 22)) });
  assert.match(text, /DTSTART:20261226T104500\r\nDTEND:20261226T113000\r\n/);
  assert.match(text, /DTSTAMP:20261225T220000Z\r\n/);
  assert.match(text, /Name: Ada\\nNote: long sleeves\\, please\\;/);
  assert.ok(text.split('\r\n').every(row => Buffer.byteLength(row) <= 75));
  assert.ok(text.startsWith('BEGIN:VCALENDAR\r\n') && text.endsWith('END:VCALENDAR\r\n'));
});

// ── getting around ──

test('addresses lead to the right room', () => {
  assert.deepEqual([viewAt('/'), tabAt('/'), roomAt('/')], ['top', 'tops', 'living']);
  assert.deepEqual([viewAt('/try/blinds'), tabAt('/try/blinds'), roomAt('/try/blinds')], ['eyes', 'accessories', 'dressing']);
  assert.deepEqual([viewAt('/look'), tabAt('/look'), roomAt('/look')], ['look', null, 'living']);
  assert.equal(roomAt('/checkout/thanks'), 'hall');
  assert.equal(roomAt('/nowhere'), 'moth');
  assert.ok(!inFittingRoom('/try/nothing') && !inFittingRoom('/about'));
  assert.deepEqual(pieces(firstLook).map(({ slot }) => slot), ['top', 'bottom', 'shoes']);
});
