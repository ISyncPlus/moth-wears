import type { Metadata } from 'next';
import Link from 'next/link';
import { Page } from '@/components/pages/Page';
import { store } from '@/lib/store';

export const metadata: Metadata = { title: 'About', description: `Who the man is, whose house it is, and why there’s a moth in the lamp.`, alternates: { canonical: '/about' } };

export default function About() {
  return (
    <Page title="Come in. He’s home." lead="Most shops hang a shirt up and leave the rest to your imagination. We gave the job to one man, and we let him keep the house.">
      <p>Whatever you pick up, he puts on. Tops are in the living room and trousers are in the study. Coats hang by the front door, shoes live on the porch, and the small things are in the dressing room. When you’ve been round the lot, stand back and look at all of it together.</p>
      <h2>About the moth</h2>
      <p>Moths have taste. They’ll walk straight past the cheap stuff and go for the good coat at the back of the wardrobe. So we put one in the lamp to keep us honest, and it goes wherever the good clothes go. Add something to your bag and you’ll see.</p>
      <p>{store.name} shortens to {store.short}. We noticed that after the moth did.</p>
      <h2>One thing you should know</h2>
      <p>He isn’t a real person. He was made on a computer, and so were the pictures of him wearing things. It’s why he never gets tired of changing, and has never once touched the heating.</p>
      <p style={{ marginTop: 30 }}><Link href="/" className="button">Try something on him</Link></p>
    </Page>
  );
}
