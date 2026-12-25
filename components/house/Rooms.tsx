'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ready } from '@/lib/pictures';
import { roomAt } from '@/lib/places';
import type { Room } from '@/lib/products';
import { wander } from '@/lib/state';
import css from './Rooms.module.css';

const photo = (room: Room) => `/look/rooms/${room}.webp`;

/** The rooms of his house, behind everything. They fade into one another as you move around. */
export function Rooms() {
  const path = usePathname();
  const wanted = wander.use() ?? roomAt(path);

  // a room is downloaded when somebody first walks into it, and shown once it can be
  const [{ here, seen }, enter] = useState({ here: wanted, seen: [wanted] });
  useEffect(() => {
    let still = true;
    ready(photo(wanted)).then(() => {
      if (still) enter(now => ({ here: wanted, seen: now.seen.includes(wanted) ? now.seen : [...now.seen, wanted] }));
    });
    return () => { still = false; };
  }, [wanted]);

  // the first room is simply there; only the later ones fade in
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { requestAnimationFrame(() => box.current?.setAttribute('data-ready', '')); }, []);

  return (
    <div ref={box} id="rooms" className={css.rooms} data-evening={path === '/wardrobe' || undefined} aria-hidden="true">
      <div className={css.camera} data-camera>
        {seen.map(room => <div key={room} className={css.room} data-here={room === here || undefined} style={{ backgroundImage: `url(${photo(room)})` }} />)}
      </div>
    </div>
  );
}
