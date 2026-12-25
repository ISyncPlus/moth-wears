import type { Metadata } from 'next';
import Link from 'next/link';
import { Page } from '@/components/pages/Page';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <Page shape="note" title="Something ate this page" lead="The moth got here first. The page you’re after has moved, or it was never here.">
      <p style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        <Link href="/" className="button">Back to the fitting room</Link>
        <Link href="/wardrobe" className="button quiet">Everything we sell</Link>
      </p>
    </Page>
  );
}
