import { useSyncExternalStore } from 'react';

type Change<T> = T | ((now: T) => T);

/** One value that any part of the page can read and change. */
export function shared<T>(first: T, get: () => T = () => first) {
  const listeners = new Set<() => void>();
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  };
  let value = first;
  let read = () => { value = get(); read = () => value; return value; }; // `get` runs once, the first time anyone looks
  return {
    get: () => read(),
    set(change: Change<T>) {
      const now = read();
      const next = typeof change === 'function' ? (change as (now: T) => T)(now) : change;
      if (Object.is(next, now)) return;
      value = next;
      listeners.forEach(listener => listener());
    },
    subscribe,
    /** For components. The server, and the very first draw in the browser, use the starting value so the two agree. */
    use: () => useSyncExternalStore(subscribe, () => read(), () => first),
  };
}

/**
 * The same, kept in this browser between visits. Nothing is sent anywhere.
 * `check` gets whatever was saved, which may be from an older version of the shop, and returns something safe to use.
 */
export function remembered<T>(key: string, first: T, check: (saved: unknown) => T) {
  const load = () => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? check(JSON.parse(saved)) : first;
    } catch {
      return first; // private browsing, or something else's data
    }
  };
  const store = shared(first, load);
  let quiet = false;
  store.subscribe(() => {
    if (quiet) return;
    try { localStorage.setItem(key, JSON.stringify(store.get())); } catch { /* full or blocked: it lasts for this visit */ }
  });
  // the same shop open in two tabs shares one bag
  if (typeof window !== 'undefined') addEventListener('storage', e => {
    if (e.key !== key && e.key !== null) return;
    quiet = true;
    store.set(load());
    quiet = false;
  });
  return store;
}
