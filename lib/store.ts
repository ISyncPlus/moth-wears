/** Everything you'd change for your own shop is in this file. */

export const store = {
  /** Shown in the browser tab and as the huge word behind the model. Three or four letters look best. */
  name: 'DON',
  tagline: 'Spatial Try-On',
  description: 'Turn the rack, pick a top and watch it go on.',
};

/**
 * The three pictures, all in public/look.
 * room: any wide photo.
 * model: the same man five times side by side, each in an equal fifth of the picture, no background.
 * garments: three across and two down, no background.
 */
export const images = {
  room: '/look/room.webp',
  model: '/look/model.webp',
  garments: '/look/garments.webp',
};

export type Item = {
  name: string;
  /** Whole dollars. */
  price: number;
  /** Which figure in the model picture wears it, counting from 0. */
  look: number;
  /** Where the garment sits in the garments picture, as a CSS background position in percent. */
  garment: readonly [x: number, y: number];
  colours: readonly (readonly [name: string, hex: string])[];
};

export const items: readonly Item[] = [
  { name: 'Basic T-shirt', price: 45, look: 0, garment: [1.14, 3.06], colours: [['White', '#f4f2ee'], ['Ash', '#c9c7c2'], ['Charcoal', '#3b3c3f'], ['Navy', '#27324d']] },
  { name: 'Basic Sweater', price: 105, look: 1, garment: [49.7, 1.39], colours: [['White', '#f6f4ef'], ['Oat', '#ddd3c2'], ['Sage', '#b9c2ae'], ['Black', '#1f1f21']] },
  { name: 'Linen Shirt', price: 95, look: 2, garment: [98.2, 3.33], colours: [['White', '#f7f6f1'], ['Sand', '#d9ccb4'], ['Sky', '#bcd0e2'], ['Olive', '#717556']] },
  { name: 'Grey Hoodie', price: 110, look: 3, garment: [1.14, 93.3], colours: [['Heather', '#a9a9a8'], ['Bone', '#e6e1d6'], ['Forest', '#33463a'], ['Black', '#1f1f21']] },
  { name: 'Ringer Tee', price: 55, look: 4, garment: [49.7, 95.3], colours: [['White / Black', '#f4f2ee'], ['Cream / Navy', '#efe6d3'], ['Grey / Red', '#c9c7c2'], ['White / Green', '#e9efe8']] },
];

export const sizes = ['S', 'M', 'L', 'XL'] as const;
export const firstSize: (typeof sizes)[number] = 'M';

export const tabs = ['Tops', 'Bottoms', 'Outerwear', 'Shoes', 'Accessories'] as const;

/**
 * The icons on the left. The first one is this page.
 * PLACEHOLDER: the other three go nowhere until you give them a link, like href: '/bag'.
 */
export const rail = [
  { icon: 'tee', label: 'Try on', href: '/' },
  { icon: 'cart', label: 'Bag', href: '' },
  { icon: 'calendar', label: 'Book a fitting', href: '' },
  { icon: 'profile', label: 'Your account', href: '' },
] as const;
