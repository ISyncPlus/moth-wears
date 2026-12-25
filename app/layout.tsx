import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { store } from '@/lib/store';
import './globals.css';

const inter = localFont({ src: './fonts/inter-latin.woff2', weight: '100 900', display: 'swap', variable: '--inter' });
// the big word has its own file, with each letter merged into one shape: otherwise its outline shows the joins
const black = localFont({ src: './fonts/inter-black-latin.woff2', weight: '900', display: 'swap', variable: '--inter-black' });

export const metadata: Metadata = {
  title: `${store.name}: ${store.tagline}`,
  description: store.description,
};

export const viewport: Viewport = { themeColor: '#e9e4dc' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${black.variable}`}>
      <body>{children}</body>
    </html>
  );
}
