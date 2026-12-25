/** Everything on sale. The names, prices, fabrics and descriptions are samples: make them yours. */

export type Tab = 'tops' | 'bottoms' | 'outerwear' | 'shoes' | 'accessories';
/** Where something goes on him. He can wear one thing in each. */
export type Slot = 'top' | 'bottom' | 'outer' | 'shoes' | 'head' | 'eyes' | 'bag';
/** A photo in public/look/rooms. */
export type Room = 'living' | 'study' | 'hall' | 'porch' | 'dressing' | 'home' | 'moth';

/** Each tab is a room in his house. */
export const tabs: readonly { id: Tab; name: string; room: Room; place: string }[] = [
  { id: 'tops', name: 'Tops', room: 'living', place: 'in the living room' },
  { id: 'bottoms', name: 'Bottoms', room: 'study', place: 'in the study' },
  { id: 'outerwear', name: 'Outerwear', room: 'hall', place: 'in the hallway' },
  { id: 'shoes', name: 'Shoes', room: 'porch', place: 'on the porch' },
  { id: 'accessories', name: 'Accessories', room: 'dressing', place: 'in the dressing room' },
];

export type Colour = {
  name: string;
  /** The end of the picture's file name. */
  id: string;
  /** The dot on the buy card: any CSS background. */
  dot: string;
};

export type Product = {
  /** The address (/try/…) and the start of every picture's file name. */
  slug: string;
  name: string;
  tab: Tab;
  slot: Slot;
  /** Whole units of the currency in lib/store.ts. */
  price: number;
  says: string;
  fabric: string;
  fit: string;
  care: string;
  /** The first one is what he tries on first. */
  colours: readonly Colour[];
  sizes: readonly string[];
  /** Sizes that have run out, like ['S', 'XL']. */
  soldOut?: readonly string[];
  /** A top that can be tucked into his waistband. */
  tucks?: boolean;
};

const clothes = ['S', 'M', 'L', 'XL'];
const feet = ['41', '42', '43', '44', '45', '46'];
export const oneSize = 'One size';

const colours = (...list: [name: string, dot: string, second?: string][]): Colour[] =>
  list.map(([name, dot, second]) => ({
    name,
    id: name.toLowerCase().replaceAll(' ', '-'),
    dot: second ? `linear-gradient(135deg, ${dot} 50%, ${second} 50%)` : dot,
  }));

const WASH = 'Machine wash at 30, inside out. Line dry.';
const LEATHER = 'Wipe with a damp cloth. Condition the leather twice a year.';

export const products: readonly Product[] = [
  // the living room
  {
    slug: 'breakfast-tee', name: 'Breakfast Tee', tab: 'tops', slot: 'top', price: 45,
    says: 'The one he pulls on before the kettle has boiled. Heavy enough to go out in.',
    fabric: 'Heavy cotton jersey', fit: 'Straight and a little boxy. Take your usual size.', care: WASH,
    colours: colours(['White', '#f3f2ef'], ['Ash', '#a6a8ab'], ['Charcoal', '#46474b'], ['Navy', '#2c3448']), sizes: clothes, tucks: true,
  },
  {
    slug: 'sofa-sweatshirt', name: 'Sofa Sweatshirt', tab: 'tops', slot: 'top', price: 105,
    says: 'Made for doing nothing, properly. Dropped shoulders, deep cuffs, no logo to explain.',
    fabric: 'Cotton fleece, brushed on the inside', fit: 'Roomy. Go down a size if you like it neat.', care: WASH,
    colours: colours(['Sage', '#939d87'], ['White', '#f3f2ef'], ['Oat', '#dccdb2'], ['Black', '#2a2a2d']), sizes: clothes,
  },
  {
    slug: 'balcony-shirt', name: 'Balcony Shirt', tab: 'tops', slot: 'top', price: 95,
    says: 'Linen, with the sleeves already rolled. It looks better at the end of the day than it did at the start.',
    fabric: 'Washed linen', fit: 'Easy through the body. Take your usual size.', care: 'Machine wash at 30. Iron it, or don’t.',
    colours: colours(['Sky', '#a6bcce'], ['White', '#f4f3ef'], ['Sand', '#d3c2a4'], ['Olive', '#676a50']), sizes: clothes, tucks: true,
  },
  {
    slug: 'landing-hoodie', name: 'Landing Hoodie', tab: 'tops', slot: 'top', price: 110,
    says: 'For the trip from the bed to the front door, and wherever the day goes after that.',
    fabric: 'Heavy cotton fleece with a lined hood', fit: 'Regular. There’s room for a tee underneath.', care: WASH,
    colours: colours(['Heather', '#a9aaad'], ['Bone', '#ebe1cc'], ['Forest', '#335040'], ['Black', '#2a2a2d']), sizes: clothes,
  },
  {
    slug: 'garage-ringer', name: 'Garage Ringer', tab: 'tops', slot: 'top', price: 55,
    says: 'Contrast collar and cuffs, like the one your uncle wore to fix the car. This one’s clean.',
    fabric: 'Cotton jersey with ribbed trims', fit: 'Neater than the Breakfast Tee. Go up a size for room.', care: WASH,
    colours: colours(['Cream and navy', '#f0e7d4', '#2c3448'], ['White and green', '#f4f3ef', '#1f7a45'], ['White and black', '#f4f3ef', '#26262a'], ['Ash and red', '#b4b5b8', '#a8322d']), sizes: clothes, tucks: true,
  },

  // the study
  {
    slug: 'study-trouser', name: 'Study Trouser', tab: 'bottoms', slot: 'bottom', price: 120,
    says: 'Pleated, pressed, and still fine for sitting on the floor in.',
    fabric: 'Wool blend with a side adjuster at the waist', fit: 'High on the waist, straight down the leg.', care: 'Dry clean, or a cold hand wash if you’re brave.',
    colours: colours(['Charcoal', '#4a4b50'], ['Stone', '#d5cab5'], ['Navy', '#2c3448'], ['Moss', '#5d604a']), sizes: clothes,
  },
  {
    slug: 'workbench-jean', name: 'Workbench Jean', tab: 'bottoms', slot: 'bottom', price: 110,
    says: 'Straight leg, proper denim, no rips. You can make your own.',
    fabric: 'Cotton denim, no stretch', fit: 'Straight. They give a little after a week.', care: 'Wash them cold, and not very often.',
    colours: colours(['Indigo', '#364a72'], ['Light wash', '#7c93a8'], ['Black', '#343639'], ['Ecru', '#e6dbc4']), sizes: clothes,
  },
  {
    slug: 'garden-chino', name: 'Garden Chino', tab: 'bottoms', slot: 'bottom', price: 95,
    says: 'Cotton twill that forgives a muddy knee.',
    fabric: 'Washed cotton twill', fit: 'Slim to straight. Take your usual size.', care: WASH,
    colours: colours(['Khaki', '#b79f75'], ['Stone', '#d9ceb9'], ['Olive', '#5f614b'], ['Navy', '#2c3448']), sizes: clothes,
  },
  {
    slug: 'toolshed-cargo', name: 'Toolshed Cargo', tab: 'bottoms', slot: 'bottom', price: 115,
    says: 'Six pockets. Your keys are in one of them.',
    fabric: 'Cotton canvas', fit: 'Loose in the leg, neat at the waist.', care: WASH,
    colours: colours(['Olive', '#5f614b'], ['Sand', '#d8c7a6'], ['Black', '#2a2a2d'], ['Clay', '#9c614b']), sizes: clothes,
  },
  {
    slug: 'patio-short', name: 'Patio Short', tab: 'bottoms', slot: 'bottom', price: 65,
    says: 'Stops above the knee. Ready before the coals are.',
    fabric: 'Linen and cotton', fit: 'Easy, with a turned-up hem.', care: 'Machine wash at 30. Dries in no time.',
    colours: colours(['Clay', '#b0705a'], ['Cream', '#efe6d3'], ['Sage', '#939d87'], ['Navy', '#2c3448']), sizes: clothes,
  },

  // the hallway
  {
    slug: 'porch-jacket', name: 'Porch Jacket', tab: 'outerwear', slot: 'outer', price: 140,
    says: 'Denim for the evenings you said you’d only be out for ten minutes.',
    fabric: 'Cotton denim with metal buttons', fit: 'Boxy, ending at the hip.', care: 'Wash it cold, and not very often.',
    colours: colours(['Light wash', '#7c93a8'], ['Indigo', '#364a72'], ['Black', '#343639'], ['Ecru', '#e6dbc4']), sizes: clothes,
  },
  {
    slug: 'doorstep-bomber', name: 'Doorstep Bomber', tab: 'outerwear', slot: 'outer', price: 165,
    says: 'Good for answering the door in. Better for leaving by it.',
    fabric: 'Matt nylon, lightly padded, ribbed trims', fit: 'Regular. It fits over the hoodie.', care: 'Cool wash, zipped up. Don’t iron.',
    colours: colours(['Olive', '#5f624a'], ['Black', '#29292c'], ['Cream', '#efe6d3'], ['Burgundy', '#5c2f37']), sizes: clothes,
  },
  {
    slug: 'hallway-overcoat', name: 'Hallway Overcoat', tab: 'outerwear', slot: 'outer', price: 285,
    says: 'Wool, down to the knee. Hang it where visitors can see it.',
    fabric: 'Wool blend, fully lined', fit: 'Room for a jumper. Take your usual size.', care: 'Dry clean. Brush it now and then.',
    colours: colours(['Camel', '#c2965f'], ['Charcoal', '#48494e'], ['Cream', '#efe6d3'], ['Bottle green', '#2c473a']), sizes: clothes,
  },
  {
    slug: 'storm-door-mac', name: 'Storm Door Mac', tab: 'outerwear', slot: 'outer', price: 190,
    says: 'Keeps the rain outside, where it belongs.',
    fabric: 'Showerproof cotton', fit: 'Straight, ending above the knee.', care: 'Dry clean, then ask for it to be reproofed.',
    colours: colours(['Stone', '#d6c8ad'], ['Navy', '#2c3448'], ['Black', '#2a2a2d'], ['Olive', '#5f614b']), sizes: clothes,
  },
  {
    slug: 'attic-puffer', name: 'Attic Puffer', tab: 'outerwear', slot: 'outer', price: 210,
    says: 'Warm as the top floor in July.',
    fabric: 'Matt nylon with thick padding', fit: 'Full. Go down a size if you’re between two.', care: 'Cool wash. Tumble low with a clean tennis ball.',
    colours: colours(['Marmalade', '#c9742e'], ['Black', '#29292c'], ['Cream', '#efe6d3'], ['Navy', '#2c3448']), sizes: clothes,
  },

  // the porch
  {
    slug: 'driveway-trainer', name: 'Driveway Trainer', tab: 'shoes', slot: 'shoes', price: 130,
    says: 'Plain leather, low and clean. Goes with everything else in the house.',
    fabric: 'Leather upper, rubber sole', fit: 'True to size.', care: LEATHER,
    colours: colours(['White', '#f3f1eb'], ['Black', '#2a2a2c'], ['Olive', '#5f614b'], ['Clay', '#9c614b']), sizes: feet,
  },
  {
    slug: 'stair-runner', name: 'Stair Runner', tab: 'shoes', slot: 'shoes', price: 145,
    says: 'Soft sole, knitted upper. Two steps at a time.',
    fabric: 'Knitted upper, foam sole', fit: 'Snug, like a sock. Go up if you’re between sizes.', care: 'Hand wash in cool water. Air dry.',
    colours: colours(['Cream', '#efe8d9'], ['Grey', '#9c9ea2'], ['Black', '#2a2a2d'], ['Navy', '#2f3d60']), sizes: feet,
  },
  {
    slug: 'boot-room-chelsea', name: 'Boot Room Chelsea', tab: 'shoes', slot: 'shoes', price: 195,
    says: 'Pull on, walk out. The scuffs are part of it.',
    fabric: 'Leather with elastic sides, rubber sole', fit: 'True to size. Leave room for a thick sock.', care: LEATHER,
    colours: colours(['Tan', '#a2673f'], ['Black', '#232323'], ['Dark brown', '#41291c'], ['Oxblood', '#57202a']), sizes: feet,
  },
  {
    slug: 'parlour-loafer', name: 'Parlour Loafer', tab: 'shoes', slot: 'shoes', price: 175,
    says: 'For the good room. Allowed in the others.',
    fabric: 'Leather inside and out', fit: 'True to size. They soften in a week.', care: LEATHER,
    colours: colours(['Oxblood', '#57202a'], ['Tan', '#a2673f'], ['Black', '#232323'], ['Dark brown', '#41291c']), sizes: feet,
  },
  {
    slug: 'veranda-slide', name: 'Veranda Slide', tab: 'shoes', slot: 'shoes', price: 60,
    says: 'One strap and no effort.',
    fabric: 'Leather strap, moulded footbed', fit: 'True to size.', care: 'Wipe with a damp cloth. Keep them out of the pool.',
    colours: colours(['Cream', '#efe7d8'], ['Black', '#2a2a2c'], ['Olive', '#5f614b'], ['Clay', '#9c614b']), sizes: feet,
  },

  // the dressing room
  {
    slug: 'rooftop-cap', name: 'Rooftop Cap', tab: 'accessories', slot: 'head', price: 35,
    says: 'Soft front, curved peak, covers a multitude of haircuts.',
    fabric: 'Washed cotton twill', fit: 'Adjusts at the back.', care: 'Hand wash. Dry it on something round.',
    colours: colours(['Olive', '#5f614b'], ['Cream', '#efe6d3'], ['Black', '#2a2a2d'], ['Navy', '#2c3448']), sizes: [oneSize],
  },
  {
    slug: 'loft-beanie', name: 'Loft Beanie', tab: 'accessories', slot: 'head', price: 30,
    says: 'A deep turn-up, for when the heating is “fine”.',
    fabric: 'Ribbed lambswool blend', fit: 'Stretches to fit.', care: 'Cold hand wash. Dry flat.',
    colours: colours(['Marmalade', '#cb7830'], ['Cream', '#efe6d3'], ['Charcoal', '#48494e'], ['Moss', '#5d604a']), sizes: [oneSize],
  },
  {
    slug: 'awning-bucket', name: 'Awning Bucket', tab: 'accessories', slot: 'head', price: 45,
    says: 'Shade you can wear.',
    fabric: 'Cotton canvas', fit: 'Medium depth, soft brim.', care: 'Hand wash. Shape the brim while it’s wet.',
    colours: colours(['Cream', '#efe6d3'], ['Olive', '#5f614b'], ['Navy', '#2c3448'], ['Clay', '#9c614b']), sizes: [oneSize],
  },
  {
    slug: 'blinds', name: 'Blinds', tab: 'accessories', slot: 'eyes', price: 85,
    says: 'Sunglasses. Pull them down when the light gets in your eyes.',
    fabric: 'Acetate frame, tinted lenses', fit: 'Medium width.', care: 'Clean with the cloth in the case, not your shirt.',
    colours: [...colours(['Black', '#1f1f21'], ['Cream', '#f1e8d6']), { name: 'Tortoise', id: 'tortoise', dot: 'radial-gradient(circle at 30% 30%, #b9793f 0 22%, #0000 24%), radial-gradient(circle at 72% 66%, #a4662f 0 24%, #0000 26%), #4a2d18' }, ...colours(['Olive', '#575b40'])], sizes: [oneSize],
  },
  {
    slug: 'letterbox-bag', name: 'Letterbox Bag', tab: 'accessories', slot: 'bag', price: 90,
    says: 'Takes a phone, keys, a paperback and the post.',
    fabric: 'Leather with a cotton lining', fit: 'The strap adjusts.', care: LEATHER,
    colours: colours(['Tan', '#b57c48'], ['Black', '#29292b'], ['Cream', '#efe6d3'], ['Olive', '#5b5f45']), sizes: [oneSize],
  },
];

const bySlug = new Map(products.map(product => [product.slug, product]));
export const find = (slug: string | null | undefined) => bySlug.get(slug ?? '');
export const inTab = (tab: Tab) => products.filter(product => product.tab === tab);
export const colourOf = (product: Product, id: string | undefined) => product.colours.find(colour => colour.id === id) ?? product.colours[0];

/** The product on its own, for cards, the bag and the wardrobe. */
export const picture = (product: Product, colour: string) => `/look/shelf/${product.slug}-${colour}.webp`;
