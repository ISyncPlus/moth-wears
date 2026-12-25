import { feelers, smallMoth, wings } from '@/lib/brand';

/** The lamp with a moth in it. Wings folded, it's also a house. */
export function Mark({ small = false, className }: { small?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 256 256" className={className} aria-hidden="true">
      <circle cx="128" cy="128" r="124" fill="#ffd27a" />
      <path d={small ? smallMoth : wings.left + wings.right + feelers} fill="#1d1916" />
    </svg>
  );
}

/** The moth on its own, wings in two parts so they can beat. */
export function MothShape({ className, wing }: { className?: string; wing?: string }) {
  return (
    <svg viewBox="28 24 200 180" className={className} aria-hidden="true" fill="currentColor">
      <path d={feelers} />
      <path className={wing} d={wings.left} />
      <path className={wing} d={wings.right} />
    </svg>
  );
}
