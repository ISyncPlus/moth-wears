import { FittingRoom } from '@/components/tryon/FittingRoom';
import css from './room.module.css';

/** One fitting room for the front door, every product and the whole look, so he never leaves while you move between them. */
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <FittingRoom />
      {children}
      <noscript><p className={css.plain}>The fitting room needs JavaScript. <a href="/wardrobe">You can still see everything we sell.</a></p></noscript>
    </>
  );
}
