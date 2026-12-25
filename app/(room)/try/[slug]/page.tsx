import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/pages/JsonLd';
import { inStock } from '@/lib/bag';
import { tryOn } from '@/lib/places';
import { find, picture, products } from '@/lib/products';
import { site, store } from '@/lib/store';

export const dynamicParams = false;
export const generateStaticParams = () => products.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

/** The picture people see when they share a product: him, wearing it. Without one, the shop's own picture is used. */
const sharePicture = (slug: string) => {
  const address = `/look/share/${slug}.jpg`;
  return existsSync(join(process.cwd(), 'public', address)) ? [{ url: address, width: 1200, height: 630 }] : undefined;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = find((await params).slug);
  if (!product) return {};
  const { name, says, slug } = product;
  const images = sharePicture(slug);
  return {
    title: name, description: says, alternates: { canonical: tryOn(slug) },
    openGraph: { title: name, description: says, url: tryOn(slug), siteName: store.name, type: 'website', ...(images && { images }) },
  };
}

export default async function Page({ params }: Props) {
  const product = find((await params).slug);
  if (!product) notFound();
  const { name, says, slug, price, fabric, colours, sizes } = product;
  return <JsonLd data={{
    '@type': 'Product', name, description: says, sku: slug, material: fabric,
    image: colours.map(({ id }) => site + picture(product, id)),
    color: colours.map(colour => colour.name).join(', '),
    brand: { '@type': 'Brand', name: store.name },
    offers: {
      '@type': 'Offer', url: site + tryOn(slug), price, priceCurrency: store.currency,
      availability: `https://schema.org/${sizes.some(size => inStock(product, size)) ? 'InStock' : 'OutOfStock'}`,
    },
  }} />;
}
