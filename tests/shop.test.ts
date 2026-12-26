import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { add, change, checkBag, count, deliveryPrice, inStock, subtotal, type Line } from '../lib/bag.ts';
import { HEIGHT, layersOf, type Outfit } from '../lib/figure.ts';
import { advise, chart, checkMeasurements, sizeFor } from '../lib/fit.ts';
import { calendarFile, openDays, openTimes } from '../lib/fittings.ts';
import { checkLook, firstLook, outfitOf, pick, pieces, takeOff, wear } from '../lib/look.ts';
import { fittingText, newReference, orderText, total, whatsAppLink } from '../lib/messages.ts';
import { money } from '../lib/money.ts';
import { readOrder } from '../lib/orders.ts';
import { inFittingRoom, roomAt, tabAt, viewAt } from '../lib/places.ts';
import { colourOf, find, inTab, picture, products, tabs, type Slot } from '../lib/products.ts';
import { checkLooks, keepLook, sameLook, wearAgain } from '../lib/saved.ts';
import { store } from '../lib/store.ts';

// Nothing here depends on the sample products. Change what you sell, the prices, the currency, the size guide
// or your hours, and these still hold: whatever is on the rack stands in for the rest.
const file = (address: string) => existsSync(new URL(`../public${address}`, import.meta.url));
const first = (slot: Slot) => products.find(product => product.slot === slot);
const forSale = products.filter(product => product.sizes.some(size => inStock(product, size)));
/** Something he can take off again. */
const extra = first('bag') ?? first('head') ?? first('eyes') ?? first('outer');
const line = (slug: string, more: Partial<Line> = {}): Line => {
  const product = find(slug)!;
  return { slug, colour: product.colours[0].id, size: product.sizes.find(size => inStock(product, size)) ?? product.sizes[0], quantity: 1, ...more };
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
  for (const { id, room } of tabs) assert.ok(inTab(id).length > 0 && file(`/look/rooms/${room}.webp`), `${id}: nothing on the rack, or no room`);
  assert.deepEqual(pieces(firstLook).map(({ slot }) => slot), ['top', 'bottom', 'shoes'], 'firstLook in lib/store.ts names something you no longer sell');
});

test('every outfit he can wear has all its pictures', () => {
  const seen = new Set<string>();
  const draw = (outfit: Outfit) => {
    const layers = layersOf(outfit);
    assert.equal(new Set(layers.map(({ key }) => key)).size, layers.length);
    layers.forEach(({ src }) => seen.add(src));
  };
  const plain = outfitOf(firstLook, 'look');
  for (const product of products) for (const { id } of product.colours) for (const size of product.sizes) for (const tucked of [false, true])
    draw({ ...plain, tucked, [product.slot]: { slug: product.slug, colour: id, size } });
  // and everything at once
  const inSlot = (slot: Slot) => products.filter(product => product.slot === slot);
  const rest = (['bottom', 'shoes', 'eyes', 'bag'] as const).flatMap(slot => inSlot(slot).slice(-1));
  for (const top of inSlot('top')) for (const outer of inSlot('outer')) for (const head of inSlot('head')) for (const size of ['S', 'XL'])
    draw({ tucked: false, ...Object.fromEntries([top, outer, head, ...rest].map(product => [product.slot, { slug: product.slug, colour: product.colours[0].id, size }])) });
  for (const src of seen) assert.ok(file(src), src);
});

test('every size that has its own photo shows it', () => {
  for (const product of products) {
    const photos = product.sizes.map(size => layersOf(outfitOf(pick(wear(firstLook, product), product, { size }), 'look')).find(({ slug, skin, z }) => slug === product.slug && !skin && z > 20)!); // 20 is the lining of a coat
    product.sizes.forEach((size, i) => {
      const own = `/look/wear/${product.slug}-${product.colours[0].id}-${size.toLowerCase()}.webp`;
      if (size !== 'M' && file(own)) assert.equal(photos[i].src, own, `there's a photo of the ${product.slug} in ${size}, but lib/figure.json doesn't mention that size`);
    });
    if (new Set(photos.map(({ src }) => src)).size < photos.length || photos.some(({ box }) => box[3] === HEIGHT)) continue; // no photos for every size, or not measured yet
    const ends = photos.map(({ box: [, y, , height] }) => y + height);
    assert.ok(ends.every((end, i) => i === 0 || end > ends[i - 1]), `a bigger ${product.slug} should be longer: ${ends}`);
  }
});

test('he tries on the size that should fit you, until you pick another', () => {
  const top = { ...first('top')!, sizes: chart.chest.map(([size]) => size) as string[], soldOut: [] };
  const [size, from] = chart.chest[chart.chest.length - 1];
  assert.equal(sizeFor(top, undefined, { chest: from }), size);
  assert.equal(sizeFor(top, top.sizes[0], { chest: from }), top.sizes[0]);
  const picked = outfitOf(pick(wear(firstLook, top), top, { size: first('top')!.sizes[0] }), 'top', { chest: from });
  assert.equal(picked.top?.size, first('top')!.sizes[0]);
});

test('something new on the rack works before it has any measurements', () => {
  const [layer] = layersOf({ tucked: false, top: { slug: 'brand-new', colour: 'red', size: 'XL' } }).filter(({ slug, skin }) => slug === 'brand-new' && !skin);
  assert.deepEqual([layer.src, layer.box, layer.window], ['/look/wear/brand-new-red.webp', [0, 0, 1080, 2598], undefined]);
});

test('a hat hides his hair, long sleeves hide his arms, long trousers hide his legs', () => {
  const sources = (outfit: Outfit) => layersOf(outfit).map(({ src, z }) => `${z} ${src}`);
  const plain: Outfit = { tucked: false, top: { slug: 'no-sleeves', colour: 'red' } };
  assert.ok(sources(plain).some(src => src.endsWith('hair.webp')) && sources(plain).some(src => src.startsWith('70 ')));
  assert.ok(!sources({ ...plain, head: { slug: 'a-hat', colour: 'red' } }).some(src => src.endsWith('hair.webp')));
  for (const { slug, slot, colours: [{ id }] } of products) if (slot === 'top' || slot === 'outer') {
    const worn = sources({ ...plain, [slot]: { slug, colour: id } });
    assert.equal(worn.some(src => src.endsWith('-cuffs')) || worn.some(src => src.includes('-cuffs.')), !worn.some(src => src.startsWith('70 ')), slug);
  }
  // small trousers stop higher, so more of his ankles shows
  for (const { slug, slot, colours: [{ id }], sizes } of products) if (slot === 'bottom') {
    const hidden = sizes.map(size => layersOf({ tucked: false, bottom: { slug, colour: id, size } }).find(({ z }) => z === 30)!.window!.split(',')).map(points => (points.length > 4 ? parseFloat(points[4].trim().split(' ')[1]) : 0));
    assert.ok(hidden.every((height, i) => i === 0 || height >= hidden[i - 1]), `${slug}: ${hidden}`);
  }
});

// ── what he has on ──

test('jackets come off while you choose what goes under them', { skip: !first('outer') }, () => {
  const jacket = first('outer')!, now = wear(firstLook, jacket);
  assert.equal(outfitOf(now, 'top').outer, undefined);
  assert.equal(outfitOf(now, 'bottom').outer, undefined);
  assert.equal(outfitOf(now, 'look').outer?.slug, jacket.slug);
});

test('tops tuck in for the trousers, unless you say otherwise', { skip: !products.some(({ tucks }) => tucks) }, () => {
  const tee = wear(firstLook, products.find(({ tucks }) => tucks)!);
  assert.equal(outfitOf(tee, 'top').tucked, false);
  assert.equal(outfitOf(tee, 'bottom').tucked, true);
  assert.equal(outfitOf({ ...tee, tuck: false }, 'bottom').tucked, false);
  assert.equal(outfitOf({ ...tee, tuck: true }, 'top').tucked, true);
  const loose = products.find(({ slot, tucks }) => slot === 'top' && !tucks);
  if (loose) assert.equal(outfitOf({ ...wear(tee, loose), tuck: true }, 'top').tucked, false); // nobody tucks in a sweatshirt
});

test('he never loses his trousers', () => {
  assert.equal(takeOff(firstLook, 'bottom'), firstLook);
  if (extra) assert.equal(takeOff(wear(firstLook, extra), extra.slot).on[extra.slot], null);
});

test('a saved look survives, and rubbish in storage does no harm', () => {
  const product = extra ?? first('top')!, { slug, slot, colours } = product;
  const now = pick(wear(firstLook, product), product, { colour: colours[colours.length - 1].id });
  assert.deepEqual(checkLook(JSON.parse(JSON.stringify(now))), now);
  assert.deepEqual(checkLook(null), firstLook);
  assert.deepEqual(checkLook({ on: { top: first('bottom')!.slug, bottom: 7, head: 'nothing' }, picks: { [slug]: { colour: 'no such color', size: 'XXXXL' }, gone: {} }, tuck: 'yes' }), { ...firstLook, picks: { [slug]: {} } });
  const kept = keepLook(keepLook([], now), now);
  assert.equal(kept.length, 1);
  assert.equal(kept[0].on[slot], slug);
  assert.ok(sameLook(kept[0], now));
  assert.ok(sameLook(wearAgain(firstLook, checkLooks(JSON.parse(JSON.stringify(kept)))[0]), now));
  assert.deepEqual(checkLooks('nope'), []);
});

// ── the bag ──

test('adding, changing and removing', () => {
  const two = products.find(({ sizes }) => sizes.length > 1)!, one = products.find(product => product !== two)!;
  let lines = add(add([], line(one.slug)), line(two.slug, { size: two.sizes[0] }));
  lines = add(lines, line(one.slug));
  assert.deepEqual(lines.map(({ slug, quantity }) => [slug, quantity]), [[two.slug, 1], [one.slug, 2]]);
  lines = add(lines, line(two.slug, { size: two.sizes[1] })); // another size is another line
  assert.equal(lines.length, 3);
  assert.equal(count(lines), 4);
  assert.equal(subtotal(lines), two.price * 2 + one.price * 2);
  assert.equal(change(lines, line(one.slug), 99).find(({ slug }) => slug === one.slug)!.quantity, 10);
  assert.equal(change(lines, line(one.slug), 0).length, 2);
});

test('a bag from storage or from the internet only keeps what the shop sells', () => {
  const good = line(forSale[0].slug, { quantity: 2 });
  assert.deepEqual(checkBag([good, { ...good, price: 1 }, { ...good, colour: 'no such color' }, { ...good, size: '99' }, { ...good, quantity: -1 }, { ...good, quantity: 'lots' }, null, 'x', { slug: '__proto__' }]), [{ ...good, quantity: 4 }]);
  assert.deepEqual(checkBag({}), []);
});

test('delivery is free once the order is big enough', { skip: !Number.isFinite(store.freeDeliveryFrom) }, () => {
  const option = { price: 7 }, { slug, price } = products[0], enough = Math.ceil(store.freeDeliveryFrom / price);
  assert.equal(deliveryPrice(option, [line(slug, { quantity: enough })]), 0);
  if (enough > 1) assert.equal(deliveryPrice(option, [line(slug, { quantity: enough - 1 })]), 7);
});

// ── ordering ──

const customer = { name: ' Ada Obi ', email: 'ada@example.com', phone: '+234 801 234 5678', address: '1 Example Close', note: '' };

test('an order is priced by the shop, not by the customer', () => {
  const [{ slug, name, price, colours }] = forSale, [delivery] = store.delivery, lines = [line(slug)];
  const order = readOrder({ lines: [{ ...lines[0], price: 0.01 }], delivery: delivery.id, customer, total: 0 }, 'MOTH-TEST');
  assert.ok(typeof order !== 'string');
  const fee = deliveryPrice(delivery, lines);
  assert.equal(total(order), price + fee);
  assert.equal(order.customer.name, 'Ada Obi');
  const text = orderText(order);
  for (const part of [`1 × ${name}, ${colours[0].name}`, `: ${money(price)}\n`, `\n${delivery.name}: ${fee ? money(fee) : 'free'}\nTotal: ${money(price + fee)}\n`]) assert.ok(text.includes(part), `${part}\n---\n${text}`);
});

test('an order with something missing gets a plain answer', () => {
  const lines = [line(forSale[0].slug)], [{ id: delivery }] = store.delivery;
  for (const [sent, answer] of [
    [null, /couldn’t read/], [{ lines: [], delivery, customer }, /empty/], [{ lines, delivery: 'pigeon', customer }, /how you’d like/],
    [{ lines, delivery }, /name/], [{ lines, delivery, customer: { ...customer, email: 'ada' } }, /email/],
    [{ lines, delivery, customer: { ...customer, phone: '12' } }, /phone/],
  ] as const) assert.match(readOrder(sent, 'MOTH-TEST') as string, answer);
  // an address is only needed when it's delivered
  for (const { id } of store.delivery) {
    const answer = readOrder({ lines, delivery: id, customer: { ...customer, address: '' } }, 'MOTH-TEST');
    if (id === 'collect') assert.ok(typeof answer !== 'string');
    else assert.match(answer as string, /address/);
  }
});

test('messages and references', () => {
  assert.match(newReference(), /^MOTH-[A-HJ-NP-Z2-9]{6}$/);
  assert.notEqual(newReference(), newReference());
  assert.match(whatsAppLink('a & b\nc'), /\?text=a%20%26%20b%0Ac$/);
  const product = first('shoes')!, colour = product.colours[0].id, [size] = product.sizes;
  assert.ok(fittingText({ when: 'Saturday', name: 'Ada', phone: '123456', note: '', pieces: [{ product, colour, size }] }).endsWith(`- ${product.name}, ${colourOf(product, colour).name}, size ${size}`));
  assert.match(money(45), /45(?![.,]\d)/); // no cents when there are none
  assert.match(money(45.5), /45[.,]50/);
});

// ── sizes ──

test('the size guide has no holes, and the advice follows it', () => {
  for (const rows of Object.values(chart)) rows.forEach(([size, from, to], i) => assert.ok(from < to && (i === 0 || from > rows[i - 1][2]), `lib/fit.ts: ${size}, ${from} to ${to}`));
  const rows = chart.chest, last = rows.length - 1, tee = { ...first('top')!, sizes: rows.map(([size]) => size) as string[], soldOut: [] as string[] };
  for (const [size, from, to] of rows) assert.deepEqual(advise(tee, { chest: (from + to) / 2 }), { size });
  assert.equal(advise(tee, { chest: (rows[0][2] + rows[1][1]) / 2 })!.size, rows[1][0]); // between two sizes: the bigger one
  assert.deepEqual(advise(tee, { chest: rows[0][1] - 5 }), { size: rows[0][0], edge: 'small' });
  assert.deepEqual(advise(tee, { chest: rows[last][2] + 5 }), { size: rows[last][0], edge: 'large' });
  assert.equal(advise(first('shoes')!, { chest: 100 }), null);
  const [[size, from, to]] = chart.foot, shoe = { ...first('shoes')!, sizes: chart.foot.map(([size]) => size) as string[], soldOut: [] as string[] };
  assert.equal(sizeFor(shoe, undefined, { foot: (from + to) / 2 }), size);
  assert.equal(sizeFor(shoe, shoe.sizes[1], { foot: (from + to) / 2 }), shoe.sizes[1]); // a size you picked yourself wins
  const usual = sizeFor(tee, undefined, {});
  assert.notEqual(sizeFor({ ...tee, soldOut: [usual] }, undefined, {}), usual); // never start on a size that's gone
  assert.equal(sizeFor({ ...tee, soldOut: tee.sizes }, undefined, { chest: rows[last][1] }), rows[last][0]);
  assert.deepEqual(checkMeasurements({ chest: 100, waist: 9, foot: '27', extra: 1 }), { chest: 100 });
});

// ── fittings ──

test('fittings are on open days, inside opening hours', () => {
  const { days: open, from, to, minutes } = store.fittings;
  const days = openDays(new Date(2026, 11, 25, 23, 30));
  assert.ok(days.length > 0 && days.every(day => (open as readonly number[]).includes(day.getDay())));
  assert.ok(days[0] >= new Date(2026, 11, 26)); // not today any more
  const start = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
  assert.equal(start(openTimes[0]), from * 60);
  assert.ok(start(openTimes.at(-1)!) + minutes <= to * 60 && start(openTimes.at(-1)!) + 2 * minutes > to * 60);
});

test('the calendar file is one a calendar will open', () => {
  const end = new Date(new Date(2026, 11, 26, 10, 45).getTime() + store.fittings.minutes * 60_000), two = (n: number) => String(n).padStart(2, '0');
  const text = calendarFile({ day: '2026-12-26', time: '10:45', text: 'Name: Ada\nNote: long sleeves, please; ' + 'and a hat '.repeat(12), now: new Date(Date.UTC(2026, 11, 25, 22)) });
  assert.ok(text.includes(`DTSTART:20261226T104500\r\nDTEND:20261226T${two(end.getHours())}${two(end.getMinutes())}00\r\n`));
  assert.match(text, /DTSTAMP:20261225T220000Z\r\n/);
  assert.match(text, /Name: Ada\\nNote: long sleeves\\, please\\;/);
  assert.ok(text.split('\r\n').every(row => Buffer.byteLength(row) <= 75));
  assert.ok(text.startsWith('BEGIN:VCALENDAR\r\n') && text.endsWith('END:VCALENDAR\r\n'));
});

// ── getting around ──

test('addresses lead to the right room', () => {
  const roomOf = (tab: string) => tabs.find(({ id }) => id === tab)!.room;
  assert.deepEqual([viewAt('/'), tabAt('/'), roomAt('/')], ['top', 'tops', roomOf('tops')]);
  for (const { slug, slot, tab } of products) assert.deepEqual([viewAt(`/try/${slug}`), tabAt(`/try/${slug}`), roomAt(`/try/${slug}`)], [slot, tab, roomOf(tab)]);
  assert.deepEqual([viewAt('/look'), tabAt('/look'), roomAt('/look')], ['look', null, 'living']);
  assert.equal(roomAt('/checkout/thanks'), 'hall');
  assert.equal(roomAt('/nowhere'), 'moth');
  assert.ok(!inFittingRoom('/try/nothing') && !inFittingRoom('/about'));
});
