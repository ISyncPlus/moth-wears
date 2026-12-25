import { ITEMS, mod, offset, place, stepWidth } from './arc.ts';
import { calm, framesSince, share } from './motion.ts';

type Parts = {
  stage: HTMLElement;
  cards: HTMLElement[];
  room: HTMLElement;
  ghost: HTMLElement;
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
  const recent = trail.filter(point => now - point.time <= 100);
  if (recent.length < 2) return 0;
  return (recent[recent.length - 1].x - recent[0].x) / Math.max(now - recent[0].time, 16);
}

/**
 * Turns the rack of cards: one loop that draws every frame, plus dragging, clicking, scrolling and arrow keys.
 * It moves the elements directly, so React only hears about it when a garment comes to rest in the middle.
 */
export function createRack({ stage, cards, room, ghost, letters }: Parts, onSettle: (item: number) => void) {
  const off = new AbortController();
  const { signal } = off;

  let width = innerWidth, height = innerHeight;
  let pos = 0, target = 0, worn = -1;
  let opened = false, intro = 0;
  let px = 0, py = 0, sx = 0, sy = 0; // the pointer, and the pointer smoothed
  let drag: Drag | null = null;

  let last = performance.now();
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const frames = framesSince(last, now);
    last = now;
    const still = calm();

    if (!drag) pos += (target - pos) * (still ? 1 : share(0.11, frames));
    if (opened) intro = still ? 1 : Math.min(1, intro + 0.012 * frames);
    const ie = 1 - (1 - intro) ** 3;
    sx += ((still ? 0 : px) - sx) * share(0.06, frames);
    sy += ((still ? 0 : py) - sy) * share(0.06, frames);

    const view = { width, height, time: now / 1000, sx, intro: ie, still };
    cards.forEach((card, i) => {
      const p = place(i, pos, view);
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

    room.style.transform = `translate3d(${(-sx * 22).toFixed(2)}px,${(-sy * 14).toFixed(2)}px,0) scale(${(1.08 - 0.03 * ie).toFixed(4)})`;
    ghost.style.transform = `translate(calc(-50% - ${(sx * 40).toFixed(2)}px),${(-sy * 16).toFixed(2)}px)`;
    letters.forEach((letter, i) => { letter.style.transform = `translateY(${((1 - ie) * (60 + 30 * i)).toFixed(2)}px)`; });

    if (opened && !drag && Math.abs(target - pos) < 0.02) {
      const item = mod(Math.round(target), ITEMS);
      if (item !== worn) onSettle((worn = item));
    }
  };
  let raf = requestAnimationFrame(frame);

  const step = (by: number) => { if (opened && !drag) target += by; };

  stage.addEventListener('pointerdown', e => {
    if (!opened || drag || !e.isPrimary || e.button !== 0) return;
    const card = (e.target as Element).closest<HTMLElement>('[data-card]');
    drag = { pointer: e.pointerId, card: card ? Number(card.dataset.card) : -1, startX: e.clientX, startY: e.clientY, from: pos, far: false, trail: [{ x: e.clientX, time: e.timeStamp }] };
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
    if (up && !far && card >= 0) target = Math.round(pos + offset(card, pos)); // a click brings that card to the middle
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

  let rolled = 0, rolledAt = 0, steppedAt = -Infinity;
  addEventListener('wheel', e => {
    // leave pinch-to-zoom alone, and the tabs when they scroll sideways on a small screen
    if (e.ctrlKey || (e.target instanceof Element && e.target.closest('[data-scrolls]'))) return;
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
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return; // Cmd + left arrow is the browser's Back
    const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!by) return;
    e.preventDefault();
    step(by);
  }, { signal });

  addEventListener('resize', () => { width = innerWidth; height = innerHeight; }, { signal });

  return {
    /** Spread the cards out and try on the first garment. */
    open() { opened = true; },
    step,
    /** Once round, back to the same garment. */
    lap() { step(ITEMS); },
    stop() {
      cancelAnimationFrame(raf);
      off.abort();
      delete document.documentElement.dataset.dragging;
    },
  };
}

export type Rack = ReturnType<typeof createRack>;
