import { mod, offset, place, stepWidth } from './arc.ts';
import { calm, framesSince, share } from './motion.ts';

type Parts = {
  stage: HTMLElement;
  room: HTMLElement;
  word: HTMLElement;
  letters: HTMLElement[];
};

type Drag = {
  pointer: number;
  /** The card under the pointer when it went down, or -1. */
  card: number;
  startX: number;
  startY: number;
  from: number;
  /** Moved 6px or more, so it's a drag and not a click. */
  far: boolean;
  /** Where the pointer was over the last tenth of a second. */
  trail: { x: number; time: number }[];
};

/** Pixels per millisecond at the moment of letting go. A pause first means "leave it here", so the speed is 0. */
export function flickSpeed(trail: Drag['trail'], now: number) {
  const last = trail[trail.length - 1];
  if (!last || now - last.time > 100) return 0;
  const recent = trail.filter(point => now - point.time <= 100);
  const from = recent.length > 1 ? recent[0] : trail[trail.length - 2]; // a slow phone reports the finger less often
  return from ? (last.x - from.x) / Math.max(now - from.time, 16) : 0;
}

/** The shortest way round from `from` to the garment `item`, in cards. */
export const wayTo = (item: number, from: number, items: number) => Math.round(mod(item - from + items / 2, items) - items / 2);

/**
 * Turns the rack of cards: one loop that draws every frame, plus dragging, clicking, scrolling and arrow keys.
 * It moves the elements directly, so React only hears about it when a garment comes to rest in the middle.
 */
export function createRack({ stage, room, word, letters }: Parts, onSettle: (item: number) => void) {
  const off = new AbortController();
  const { signal } = off;

  let width = innerWidth, height = innerHeight;
  let cards: HTMLElement[] = [], items = 1;
  let pos = 0, target = 0, worn = -1;
  let awake = false; // has the shop opened?
  let out = false; // are the cards out, or folded away behind him?
  let spread = 0, intro = 0;
  let onFolded: (() => void) | null = null;
  let px = 0, py = 0, sx = 0, sy = 0; // the pointer, and the pointer smoothed
  let drag: Drag | null = null;

  let last = performance.now();
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const frames = framesSince(last, now);
    last = now;
    const still = calm();

    if (!drag) pos += (target - pos) * (still ? 1 : share(0.11, frames));
    // the first time the cards take their time; after that, changing tabs is quicker
    if (out) spread = still ? 1 : Math.min(1, spread + (intro < 1 ? 0.012 : 0.026) * frames);
    else spread = still ? 0 : Math.max(0, spread - 0.075 * frames);
    if (awake) intro = still ? 1 : Math.min(1, intro + 0.012 * frames);
    const ease = (t: number) => 1 - (1 - t) ** 3;
    sx += ((still ? 0 : px) - sx) * share(0.06, frames);
    sy += ((still ? 0 : py) - sy) * share(0.06, frames);

    const glance = { width, height, time: now / 1000, sx, spread: ease(spread), still };
    cards.forEach((card, i) => {
      const p = place(i, pos, cards.length, glance);
      const { style } = card;
      const hidden = p.opacity < 0.01;
      style.visibility = hidden ? 'hidden' : 'visible';
      if (hidden) return;
      // each card brings its own perspective: a shared 3D scene makes the glass flicker
      style.transform = `translate(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px) perspective(1300px) translateZ(${p.z.toFixed(2)}px) rotateY(${p.ry.toFixed(3)}deg) rotateX(${(-sy * 6).toFixed(3)}deg) scale(${p.scale.toFixed(4)})`;
      style.opacity = p.opacity.toFixed(3);
      style.filter = p.blur > 0.05 ? `blur(${p.blur.toFixed(2)}px)` : 'none';
      style.zIndex = String(p.layer);
    });

    room.style.transform = `translate3d(${(-sx * 22).toFixed(2)}px,${(-sy * 14).toFixed(2)}px,0) scale(${(1.03 - 0.03 * ease(intro)).toFixed(4)})`;
    word.style.transform = `translate(${(-sx * 40).toFixed(2)}px,${(-sy * 16).toFixed(2)}px)`;
    letters.forEach((letter, i) => { letter.style.transform = `translateY(${((1 - ease(intro)) * (60 + 30 * i)).toFixed(2)}px)`; });

    if (spread === 0 && onFolded) {
      const then = onFolded;
      onFolded = null;
      then();
    }
    if (out && !drag && Math.abs(target - pos) < 0.02) {
      const item = mod(Math.round(target), items);
      if (item !== worn) onSettle((worn = item));
    }
  };
  let raf = requestAnimationFrame(frame);

  const step = (by: number) => { if (out && !drag) target += by; };

  stage.addEventListener('pointerdown', e => {
    if (!out || drag || !e.isPrimary || e.button !== 0) return;
    const card = (e.target as Element).closest<HTMLElement>('[data-card]');
    drag = { pointer: e.pointerId, card: card ? cards.indexOf(card) : -1, startX: e.clientX, startY: e.clientY, from: pos, far: false, trail: [{ x: e.clientX, time: e.timeStamp }] };
    stage.setPointerCapture(e.pointerId);
  }, { signal });

  stage.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.pointer) return;
    const dx = e.clientX - drag.startX;
    if (!drag.far && Math.hypot(dx, e.clientY - drag.startY) >= 6) {
      drag.far = true;
      document.documentElement.dataset.dragging = ''; // for the cursor
    }
    pos = drag.from - dx / stepWidth(width, height);
    drag.trail = [...drag.trail.filter(point => e.timeStamp - point.time <= 100), { x: e.clientX, time: e.timeStamp }];
  }, { signal });

  const release = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.pointer) return;
    const { card, far, trail } = drag;
    drag = null;
    delete document.documentElement.dataset.dragging;
    if (e.pointerType === 'touch') px = py = 0; // no finger, no tilt
    const up = e.type === 'pointerup';
    if (up && !far && card >= 0) target = Math.round(pos + offset(card, pos, cards.length)); // a click brings that card to the middle
    else target = Math.round(pos - (up && far ? flickSpeed(trail, e.timeStamp) : 0) * 3.2);
  };
  stage.addEventListener('pointerup', release, { signal });
  stage.addEventListener('pointercancel', release, { signal });
  stage.addEventListener('lostpointercapture', release, { signal });

  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' && !drag) return;
    px = e.clientX / width - 0.5;
    py = e.clientY / height - 0.5;
  }, { signal });

  /** Scrolling and typing belong to an open sheet, not to the rack behind it. */
  const elsewhere = (e: Event) =>
    document.querySelector('dialog[open]') !== null || (e.target instanceof Element && e.target.closest('[data-scrolls], input, select, textarea') !== null);

  let rolled = 0, rolledAt = 0, steppedAt = -Infinity;
  addEventListener('wheel', e => {
    if (e.ctrlKey || elsewhere(e)) return; // leave pinch-to-zoom alone
    e.preventDefault();
    const by = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? height : 1);
    if (!by) return;
    if (e.timeStamp - rolledAt > 200 || Math.sign(by) !== Math.sign(rolled)) rolled = 0; // a new scroll, or a change of mind
    rolledAt = e.timeStamp;
    rolled += by;
    if (Math.abs(rolled) > 60 && e.timeStamp - steppedAt >= 260) {
      step(Math.sign(rolled));
      rolled = 0;
      steppedAt = e.timeStamp;
    }
  }, { signal, passive: false });

  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || elsewhere(e)) return; // Cmd + left arrow is the browser's Back
    const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!by) return;
    e.preventDefault();
    step(by);
  }, { signal });

  addEventListener('resize', () => { width = innerWidth; height = innerHeight; }, { signal });

  return {
    /** Hang up the cards that are on the page now, with `item` in the middle. */
    load(item: number, count: number) {
      cards = [...stage.querySelectorAll<HTMLElement>('[data-card]')];
      items = count;
      pos = target = item;
      worn = -1;
    },
    /** Open the shop: the letters rise up the wall. */
    wake() { awake = true; },
    /** Bring the cards out. He puts on whatever is in the middle. */
    open() { out = true; onFolded = null; },
    /** Fold the cards away behind him, then do something. */
    fold(then?: () => void) {
      out = false;
      drag = null;
      delete document.documentElement.dataset.dragging;
      onFolded = then ?? null;
    },
    step,
    /** Turn to a garment, the short way round. */
    turnTo(item: number) { target = Math.round(target); target += wayTo(item, target, items); },
    stop() {
      cancelAnimationFrame(raf);
      off.abort();
      room.style.transform = '';
      delete document.documentElement.dataset.dragging;
    },
  };
}

export type Rack = ReturnType<typeof createRack>;
