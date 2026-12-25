import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Header } from '@/components/house/Header';
import { Rail } from '@/components/house/Rail';
import { Rooms } from '@/components/house/Rooms';
import { Sheets } from '@/components/sheets/Sheets';
import { site, store } from '@/lib/store';
import './globals.css';

const mona = localFont({
  src: './fonts/mona-sans.woff2',
  weight: '400 800',
  display: 'swap',
  variable: '--mona',
  declarations: [{ prop: 'font-stretch', value: '100% 125%' }],
});

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: `${store.name}: try the clothes on him first`, template: `%s, ${store.name}` },
  description: store.description,
  applicationName: store.name,
  openGraph: { type: 'website', siteName: store.name, locale: store.locale.replace('-', '_') },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#87765f' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={mona.variable}>
      <body>
        <Rooms />
        <Header />
        {children}
        <Rail />
        <Sheets />
      </body>
    </html>
  );
}
