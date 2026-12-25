import { preload } from 'react-dom';
import { FittingRoom } from '@/components/FittingRoom';
import { images } from '@/lib/store';

export default function Page() {
  preload(images.model, { as: 'image', fetchPriority: 'high' });
  preload(images.garments, { as: 'image', fetchPriority: 'high' });
  preload(images.room, { as: 'image', fetchPriority: 'high' });
  return <FittingRoom />;
}
