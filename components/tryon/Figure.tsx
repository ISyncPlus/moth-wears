'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Camera } from '@/lib/camera';
import { COLLAR, HEIGHT, WIDTH, layersOf, pivot, place, point, sizing, type Layer, type Outfit } from '@/lib/figure';
import { calm, EASE } from '@/lib/motion';
import { allReady } from '@/lib/pictures';
import { find } from '@/lib/products';
import css from './Figure.module.css';

const LIGHT = 'cubic-bezier(.65,0,.35,1)';
const TOP_OF_HIS_HEAD = 40;

const percent = (units: number) => (Math.min(Math.max(units, 0), HEIGHT) / HEIGHT) * 100;
const keysOf = (layers: Layer[]) => layers.map(({ key }) => key).join('|');

type Props = {
  /** null until there's something to show. */
  outfit: Outfit | null;
  sizes: Record<string, string>;
  /** Where he stands. null until the page has been measured. */
  camera: (Camera & { height: number; smooth: boolean }) | null;
};

/** The man. When what he's wearing changes, a line of light sweeps down him and leaves the new clothes behind it. */
export function Figure({ outfit, sizes, camera }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);

  // `shown` is on him now. `next` is what the light is bringing in, if it's on its way down.
  const [{ shown, next }, change] = useState<{ shown: Layer[]; next: Layer[] | null }>({ shown: [], next: null });
  const wanted = useMemo(() => outfit && layersOf(outfit), [outfit]);
  const wantedKeys = wanted && keysOf(wanted);

  useEffect(() => {
    if (!wanted) return;
    let still = true;
    allReady(wanted.map(({ src }) => src)).then(() => {
      if (!still) return;
      // if the light was still moving, that outfit counts as on and the new one starts from there
      change(now => {
        const base = now.next ?? now.shown;
        return keysOf(base) === wantedKeys ? now : { shown: base, next: wanted };
      });
    });
    return () => { still = false; };
  }, [wantedKeys]); // the keys say everything about `wanted` that matters

  // the camera: he's drawn at his real size on the screen, so he stays sharp, and glides there from where he was
  const glide = useRef<Animation>(null);
  useLayoutEffect(() => {
    if (!camera) return;
    const el = box.current!;
    const before = el.style.width ? el.getBoundingClientRect() : null;
    glide.current?.cancel();
    const width = WIDTH * camera.scale;
    Object.assign(el.style, { left: `${camera.x}px`, top: `${camera.y}px`, width: `${width}px`, height: `${HEIGHT * camera.scale}px` });
    if (!before || !camera.smooth || calm()) return;
    glide.current = el.animate(
      [{ transform: `translate(${before.left - camera.x}px,${before.top - camera.y}px) scale(${before.width / width})` }, { transform: 'none' }],
      { duration: 1100, easing: EASE },
    );
  }, [camera]);

  const lens = useRef(camera);
  useLayoutEffect(() => { lens.current = camera; });

  useLayoutEffect(() => {
    if (!next) return;
    const finish = () => change(now => (now.next === next ? { shown: next, next: null } : now));
    if (calm() || !lens.current) return finish();

    const arriving = next.filter(({ key }) => !shown.some(layer => layer.key === key));
    const leaving = shown.filter(({ key }) => !next.some(layer => layer.key === key));
    // only a colour changed? then the light just crosses that garment, and quicker
    const dyed = arriving.length === leaving.length && arriving.every(({ z, slug }) => slug && leaving.some(layer => layer.z === z && layer.slug === slug));

    const { y, scale, height } = lens.current;
    const seen = [-y / scale, (height - y) / scale];
    const extent = dyed ? [Math.min(...arriving.map(({ box }) => box[1])), Math.max(...arriving.map(({ box }) => box[1] + box[3]))] : [TOP_OF_HIS_HEAD, HEIGHT];
    const from = percent(Math.max(extent[0], seen[0]));
    const to = percent(Math.max(Math.min(extent[1], seen[1]), extent[0]));
    const sweep: KeyframeAnimationOptions = { duration: dyed ? 600 : 950, easing: LIGHT, fill: 'forwards' };

    const all = (state: string) => [...box.current!.querySelectorAll<HTMLElement>(`[data-layer="${state}"]`)];
    const running = [
      ...all('arriving').map(el => el.animate([{ clipPath: `inset(0 0 ${100 - from}% 0)` }, { clipPath: `inset(0 0 ${100 - to}% 0)` }], sweep)),
      // the old clothes leave as the line passes, so they don't stick out from behind the new ones (1px overlap: no gap)
      ...all('leaving').map(el => el.animate([{ clipPath: `inset(calc(${from}% - 1px) 0 0 0)` }, { clipPath: `inset(calc(${to}% - 1px) 0 0 0)` }], sweep)),
    ];
    const clock = line.current!.animate([
      { top: `${from}%`, transform: 'scaleX(.2)', opacity: 0 },
      { top: `${from + (to - from) * 0.06}%`, transform: 'scaleX(1)', opacity: 1, offset: 0.08 },
      { top: `${from + (to - from) * 0.94}%`, transform: 'scaleX(1)', opacity: 1, offset: 0.92 },
      { top: `${to}%`, transform: 'scaleX(.2)', opacity: 0 },
    ], sweep);
    running.push(clock);
    if (!dyed) {
      running.push(grid.current!.animate([
        { clipPath: `inset(${from}% 0 ${100 - from}% 0)` },
        { clipPath: `inset(${from}% 0 ${100 - to}% 0)`, offset: 0.5 },
        { clipPath: `inset(${to}% 0 ${100 - to}% 0)` },
      ], { ...sweep, duration: 1092 }));
      // new cloth settles onto him
      all('arriving').filter(el => el.dataset.cloth).forEach(el => running.push(el.animate([{ transform: 'scale(1.012)' }, { transform: 'none' }], { duration: 1250, easing: 'ease-out' })));
    }
    clock.onfinish = finish;
    return () => running.forEach(animation => animation.cancel());
  }, [next]); // `shown` always changes together with it

  const has = (layers: Layer[], key: string) => layers.some(layer => layer.key === key);
  const layers = next ? [...next, ...shown.filter(({ key }) => !has(next, key))] : shown;
  return (
    <div ref={box} className={css.figure} aria-hidden="true">
      {layers.map(layer => (
        <Picture key={layer.key} layer={layer} size={layer.slug ? sizes[layer.slug] : undefined} state={!next ? 'on' : !has(next, layer.key) ? 'leaving' : has(shown, layer.key) ? 'on' : 'arriving'} />
      ))}
      <div ref={grid} className={css.grid} />
      <div ref={line} className={css.light} />
    </div>
  );
}

function Picture({ layer: { src, box, z, window, part, slug, wrist }, size, state }: { layer: Layer; size?: string; state: 'on' | 'arriving' | 'leaving' }) {
  const slot = find(slug)?.slot;
  const fitted = slot === 'top' || slot === 'bottom' || slot === 'outer'; // comes in S to XL
  const [wide, long] = fitted ? sizing(slot, size) : [1, 1];
  const still = pivot(slot ?? 'top');
  // a long sleeve takes his hand with it; a bare arm hangs a little looser in a big one
  const reach = wrist && (wrist.x - still[0]) * (wide - 1) * (!wrist.held && wide > 1 ? 0.7 : 1);

  // a plain picture: it's already the right size, and it has to be ready at an exact moment
  const image = <img src={src} alt="" draggable={false} decoding="sync" style={place(box)} />;
  const cloth = (
    <div className={css.cloth} style={{
      clipPath: part,
      ...(reach !== undefined ? { transform: `translateX(${(reach / WIDTH) * 100}%)` } : fitted && { transform: `scale(${wide},${long})`, transformOrigin: point(still) }),
    }}>{image}</div>
  );
  return (
    <div className={css.layer} data-layer={state} data-cloth={wrist ? undefined : slug} style={{ zIndex: z }}>
      {fitted && wide > 1 && slot !== 'bottom' && !wrist && <div className={css.window} style={{ clipPath: COLLAR }}>{image}</div>}
      {window ? <div className={css.window} style={{ clipPath: window }}>{cloth}</div> : cloth}
    </div>
  );
}

/** A small, still version: for looks you've saved. */
export function Doll({ outfit }: { outfit: Outfit }) {
  return (
    <div className={css.doll} aria-hidden="true">
      {layersOf(outfit).map(layer => <Picture key={layer.key} layer={layer} state="on" />)}
    </div>
  );
}
