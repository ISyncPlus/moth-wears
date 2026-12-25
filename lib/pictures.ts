const pictures = new Map<string, { image: HTMLImageElement; ready: Promise<void> }>();

/** Fetches a picture and resolves when the browser can draw it without a hitch. A missing picture doesn't hold anything up. */
export function ready(src: string): Promise<void> {
  let picture = pictures.get(src);
  if (!picture) {
    const image = new Image();
    image.src = src;
    picture = { image, ready: image.decode().catch(() => {}) }; // holding on to the image keeps it warm
    pictures.set(src, picture);
  }
  return picture.ready;
}

export const allReady = (sources: readonly string[]) => Promise.all(sources.map(ready)).then(() => {});

/** Do something when the browser has nothing better to do. */
export function whenIdle(then: () => void) {
  if (typeof requestIdleCallback === 'function') {
    const id = requestIdleCallback(then, { timeout: 4000 });
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(then, 1500);
  return () => clearTimeout(id);
}
