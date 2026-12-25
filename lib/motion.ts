/** True when the visitor has asked their device for less motion. */
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export const EASE = 'cubic-bezier(.2,.8,.2,1)';

/** The animation speeds are written for 60 frames a second. This many of those frames have really gone by. */
export const framesSince = (last: number, now: number) => Math.min(Math.max(now - last, 0), 50) / (1000 / 60);

/** The share of the remaining distance to cover, so a 120 Hz screen moves at the same speed as a 60 Hz one. */
export const share = (perFrame: number, frames: number) => 1 - (1 - perFrame) ** frames;

/** Phones, and tablets held upright, get a wider spread. The stylesheets use the same rule. */
export const upright = (width: number, height: number) => width < 768 || height >= width;
