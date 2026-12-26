'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { camera, type Frame } from '@/lib/camera';
import { layersOf } from '@/lib/figure';
import { canTuck, colourPicked, firstLook, lastIn, outfitOf, pick, pieces, sizeOf, takeOff, tucked, wear } from '@/lib/look';
import { money } from '@/lib/money';
import { calm, EASE, upright } from '@/lib/motion';
import { allReady, ready, whenIdle } from '@/lib/pictures';
import { inFittingRoom, productAt, tabAt, tryOn, viewAt } from '@/lib/places';
import { find, inTab, picture, tabs, type Tab } from '@/lib/products';
import { createRack, type Rack } from '@/lib/rack';
import { keepLook, sameLook } from '@/lib/saved';
import { look, measurements, mothIsHome, news, savedLooks, sheet } from '@/lib/state';
import { store } from '@/lib/store';
import { DetailsSheet } from '../sheets/DetailsSheet';
import { Arrows } from './Arrows';
import { BuyCard } from './BuyCard';
import { Cards } from './Cards';
import { Cursor } from './Cursor';
import { Figure } from './Figure';
import { LookCard } from './LookCard';
import { Moth } from './Moth';
import { Word } from './Word';
import css from './FittingRoom.module.css';

const indexIn = (tab: Tab, slug: string) => Math.max(0, inTab(tab).findIndex(product => product.slug === slug));

/**
 * The fitting room. The web address says what to show (see lib/places.ts), `look` remembers what he has on,
 * and the rack tells us when something new comes to rest in the middle.
 */
export function FittingRoom() {
  const path = usePathname();
  const view = viewAt(path);
  const wearing = look.use();
  const body = measurements.use();

  const stage = useRef<HTMLElement>(null);
  const word = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const rack = useRef<Rack>(null);

  /** The tab whose clothes are on the rack, and the one in the middle. */
  const [tab, hang] = useState<Tab>(() => tabAt(path) ?? 'tops');
  const [middle, setMiddle] = useState(() => (productAt(path) ?? lastIn(wearing, tab)).slug);
  const hung = useRef(tab);
  const items = useMemo(() => inTab(tab), [tab]);
  const product = find(middle) ?? items[0];
  /** False until the first pictures are here. */
  const [awake, wake] = useState(false);

  // ── the rack ──
  useEffect(() => {
    const start = productAt(location.pathname) ?? lastIn(look.get(), hung.current);
    look.set(now => (tabAt(location.pathname) ? wear(now, start) : now));
    setMiddle(start.slug);

    const made = createRack({
      stage: stage.current!,
      room: document.getElementById('rooms')!,
      word: word.current!,
      letters: [...word.current!.querySelectorAll<HTMLElement>('[data-letter]')],
    }, item => {
      const settled = inTab(hung.current)[item];
      setMiddle(settled.slug);
      look.set(now => wear(now, settled));
      // the address follows him, except at the front door, which stays the front door until you turn the rack
      const address = tryOn(settled.slug);
      if (inFittingRoom(location.pathname) && location.pathname !== address && !(location.pathname === '/' && settled.slug === start.slug)) history.replaceState(null, '', address);
    });
    rack.current = made;
    made.load(indexIn(hung.current, start.slug), inTab(hung.current).length);

    // open once he and the clothes are ready to draw, or after six seconds on a very slow line
    let left = false;
    const slow = new Promise<void>(resolve => { setTimeout(resolve, 6000); });
    const pictures = [...layersOf(outfitOf(look.get(), viewAt(location.pathname), measurements.get())).map(({ src }) => src), ...inTab(hung.current).map(item => picture(item, colourPicked(look.get(), item).id))];
    Promise.race([allReady(pictures), slow]).then(() => {
      if (left) return;
      wake(true);
      made.wake();
      if (tabAt(location.pathname)) made.open();
    });
    return () => { left = true; made.stop(); rack.current = null; };
  }, []);

  // a new address: turn the rack, or fold it away and bring out another
  const been = useRef(path);
  useEffect(() => {
    if (been.current === path) return; // just arrived: that's handled above
    been.current = path;
    const made = rack.current;
    const address = location.pathname; // `path` can be a moment behind when he's moving fast
    if (!made || !inFittingRoom(address)) return;
    const next = tabAt(address);
    if (!next) return made.fold();
    const wanted = productAt(address) ?? lastIn(look.get(), next);
    if (next === hung.current) {
      made.turnTo(indexIn(next, wanted.slug));
      made.open();
    } else made.fold(() => {
      hung.current = next;
      setMiddle(wanted.slug);
      hang(next);
    });
  }, [path]);

  // the new clothes are on the page: hang them on the rack and bring it out (`middle` was set together with `tab`)
  const loaded = useRef(tab);
  useLayoutEffect(() => {
    if (loaded.current === tab) return;
    loaded.current = tab;
    rack.current?.load(indexIn(tab, middle), inTab(tab).length);
    rack.current?.open();
  }, [tab, middle]);

  // ── the camera ──
  const [frame, setFrame] = useState<(Frame & { smooth: boolean }) | null>(null);
  const measure = useCallback((smooth: boolean) => {
    const width = innerWidth, height = innerHeight;
    const top = document.getElementById('header')!.getBoundingClientRect().bottom;
    const root = document.documentElement.style;
    let brow = top + height * 0.035;
    if (upright(width, height)) {
      const letters = ((width - 40) * 210) / 898.7;
      const wall = top + height * 0.024;
      root.setProperty('--word', `${wall}px`);
      brow = wall + letters * 0.86; // his hair just overlaps the letters
    }
    const sill = card.current!.getBoundingClientRect().top - 10;
    root.setProperty('--brow', `${brow}px`);
    root.setProperty('--sill', `${sill}px`);
    root.setProperty('--middle', `${brow + (sill - brow) * (upright(width, height) ? 0.42 : 0.5)}px`); // on phones, clear of the icons
    setFrame(now => (now && now.width === width && now.height === height && now.brow === brow && now.sill === sill ? now : { width, height, brow, sill, smooth }));
  }, []);
  useLayoutEffect(() => measure(true), [measure, view, middle]);
  // a layout effect, because it has to stop at the very moment you leave the fitting room and the card goes
  useLayoutEffect(() => {
    const resized = () => measure(false);
    const grown = new ResizeObserver(() => measure(true));
    grown.observe(card.current!);
    addEventListener('resize', resized);
    return () => { grown.disconnect(); removeEventListener('resize', resized); };
  }, [measure]);

  const shot = useMemo(() => frame && { ...camera(view, frame), height: frame.height, smooth: frame.smooth }, [view, frame]);
  useLayoutEffect(() => {
    if (!shot) return;
    const room = document.querySelector<HTMLElement>('#rooms [data-camera]')!;
    word.current!.parentElement!.style.setProperty('--gap', `${shot.gap}px`);
    const before = getComputedStyle(room).transform;
    room.style.transform = `scale(${shot.room})`;
    if (shot.smooth && !calm()) room.animate([{ transform: before }, { transform: `scale(${shot.room})` }], { duration: 1100, easing: EASE });
  }, [shot]);
  useEffect(() => () => { document.querySelector<HTMLElement>('#rooms [data-camera]')?.style.removeProperty('transform'); }, []);

  // ── what he has on ──
  const outfit = useMemo(() => (awake ? outfitOf(wearing, view, body) : null), [awake, wearing, view, body]);
  const sizes = useMemo(
    () => Object.fromEntries([...pieces(wearing), product].map(piece => [piece.slug, sizeOf(wearing, piece, body)])),
    [wearing, product, body],
  );

  // get the rest of this rack ready while he's standing there
  useEffect(() => {
    if (!awake) return;
    return whenIdle(() => {
      const now = look.get();
      for (const item of inTab(tab)) for (const { src } of layersOf(outfitOf(wear(now, item), item.slot, measurements.get()))) ready(src);
      for (const { room } of tabs) ready(`/look/rooms/${room}.webp`);
      // the front page fetched these early (see app/(room)/page.tsx), so somebody back in other clothes might as well keep them
      if (location.pathname === '/') for (const { src } of layersOf(outfitOf(firstLook, 'top'))) ready(src);
    });
  }, [awake, tab]);

  // then this one in its other sizes, which is what people try next
  const colour = colourPicked(wearing, product).id;
  useEffect(() => {
    if (!awake || view === 'look') return;
    return whenIdle(() => {
      const now = wear(look.get(), product);
      for (const size of product.sizes) for (const { src } of layersOf(outfitOf(pick(now, product, { size }), product.slot))) ready(src);
    });
  }, [awake, view, product, colour]);

  const place = tabs.find(({ id }) => id === tab)!.place;
  const onHim = wearing.on[product.slot] === product.slug;
  useEffect(() => {
    if (!inFittingRoom(location.pathname)) return;
    document.title = path === '/' ? `${store.name}: try the clothes on him first` : `${view === 'look' ? 'The whole look' : product.name}, ${store.name}`;
  }, [path, view, product]);

  return (
    <main id="main">
      <h1 className="sr-only">{view === 'look' ? 'The whole look' : path === '/' ? store.name : product.name}</h1>
      <Word ref={word} mothIsHome={mothIsHome.use()} />
      <Cards ref={stage} items={items} wearing={wearing} still={view === 'look'} />
      <Figure outfit={outfit} camera={shot} />
      {view !== 'look' && <Arrows onStep={by => rack.current?.step(by)} />}

      <div className={css.bottom}>
        <div className={css.actions}>
          {view === 'look' ? (
            <SaveLook />
          ) : (
            <>
              {(view === 'top' || view === 'bottom') && canTuck(wearing) && (
                <button type="button" className={`${css.action} milk`} aria-pressed={tucked(wearing, view)} onClick={() => look.set(now => ({ ...now, tuck: !tucked(now, view) }))}>
                  {tucked(wearing, view) ? 'Let it out' : 'Tuck it in'}
                </button>
              )}
              {!['top', 'bottom', 'shoes'].includes(product.slot) && (
                <button type="button" className={`${css.action} milk`} onClick={() => look.set(now => (onHim ? takeOff(now, product.slot) : wear(now, product)))}>
                  {onHim ? 'Take it off' : 'Put it on'}
                </button>
              )}
              <Link
                href="/look" className={`${css.action} ${css.whole} milk`}
                onClick={e => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  history.pushState(null, '', '/look');
                }}
              >Whole look</Link>
            </>
          )}
        </div>
        <div ref={card} className={css.card}>
          {view === 'look' ? <LookCard wearing={wearing} sizes={sizes} /> : <BuyCard product={product} wearing={wearing} size={sizes[product.slug]} />}
        </div>
      </div>

      <DetailsSheet product={product} wearing={wearing} size={sizes[product.slug]} />
      <Moth />
      <Cursor />
      <p className="sr-only" aria-live="polite">
        {awake && (view === 'look' ? `The whole look: ${pieces(wearing).map(({ name }) => name).join(', ')}` : onHim ? `He’s ${place}, trying on the ${product.name}, ${money(product.price)}` : `He took off the ${product.name}`)}
      </p>
    </main>
  );
}

function SaveLook() {
  const wearing = look.use();
  const saved = savedLooks.use().some(kept => sameLook(kept, wearing));
  return (
    <button type="button" className={`${css.action} milk`} onClick={() => {
      if (saved) return sheet.set('fit');
      savedLooks.set(looks => keepLook(looks, wearing));
      news.set('Saved. You’ll find it under Your fit.');
    }}>{saved ? 'Saved. See your looks' : 'Save this look'}</button>
  );
}
