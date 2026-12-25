import { preload } from 'react-dom';
import { firstLook, outfitOf } from '@/lib/look';
import { layersOf } from '@/lib/figure';
import { site, store } from '@/lib/store';
import { JsonLd } from '@/components/pages/JsonLd';

export default function Page() {
  for (const { src } of layersOf(outfitOf(firstLook, 'top'))) preload(src, { as: 'image', fetchPriority: 'high' });
  return <JsonLd data={{ '@type': 'ClothingStore', name: store.name, alternateName: store.short, description: store.description, url: site, image: `${site}/opengraph-image.jpg`, ...(store.email && { email: store.email }), ...(store.address && { address: store.address }) }} />;
}
