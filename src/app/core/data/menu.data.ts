export type MenuCategory =
  | 'All'
  | 'Signature Coffee'
  | 'Espresso'
  | 'Hot Coffee'
  | 'Cold Coffee'
  | 'Bakery'
  | 'Desserts'
  | 'Savoury';

export interface MenuProduct {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'All' | 'Hot Coffee' | 'Cold Coffee'>;
  tags: Array<'Signature Coffee' | 'Espresso' | 'Hot Coffee' | 'Cold Coffee' | 'Bakery' | 'Desserts' | 'Savoury'>;
  group: 'coffee' | 'food';
  priceInr: number;
  bestseller?: boolean;
  shortDescription: string;
  description: string;
  notes: string[];
  origin?: string;
  roast?: string;
  volume?: string;
  featured: boolean;
  image: string;
  alt: string;
  has3DModel: boolean;
  /** Used by the optional interactive 3D showcase for coffee & pastry vessels */
  showcase: {
    vessel: 'latte' | 'cappuccino' | 'espresso' | 'mocha' | 'cold-brew' | 'flat-white' | 'pastry';
    accentColor: string;
    liquidColor: string;
    foamColor: string;
    cupColor: string;
    showSteam: boolean;
  };
}

/**
 * Editable menu & INR pricing catalog — 21 distinct products.
 * Replace any image path in `public/images/` with licensed WebP/AVIF photography
 * to customize for a live café client.
 */
export const MENU_PRODUCTS: MenuProduct[] = [
  /* ===================== COFFEE COLLECTION (6) ===================== */
  {
    id: 'double-espresso',
    name: 'Double Espresso',
    category: 'Espresso',
    tags: ['Espresso', 'Hot Coffee'],
    group: 'coffee',
    priceInr: 260,
    bestseller: true,
    shortDescription: 'Pure tiger-striped crema with dense molasses body and clean finish.',
    description:
      'Extracted at 93°C and 9 bars in a pre-warmed matte obsidian demitasse. Unapologetically bold with aromatic jasmine top notes giving way to dark plum and bittersweet cacao.',
    notes: ['Dark Plum', 'Molasses', '85% Cacao'],
    origin: 'Yirgacheffe & Coorg Blend',
    roast: 'City+ Roast',
    volume: '60 ml',
    featured: true,
    image: '/images/double-espresso.svg',
    alt: 'Double Espresso with tiger-striped golden crema in a dark matte demitasse cup',
    has3DModel: true,
    showcase: {
      vessel: 'espresso',
      accentColor: '#a98155',
      liquidColor: '#2c180e',
      foamColor: '#9c6232',
      cupColor: '#211d1a',
      showSteam: true,
    },
  },
  {
    id: 'velvet-cappuccino',
    name: 'Velvet Cappuccino',
    category: 'Espresso',
    tags: ['Espresso', 'Hot Coffee'],
    group: 'coffee',
    priceInr: 320,
    bestseller: true,
    shortDescription: 'Silky microfoam dome over rich espresso, dusted with Dutch cocoa.',
    description:
      'Classic Italian ratio perfected for unhurried mornings. A syrupy double shot lifted by dense, glossy microfoam in warm mocha stoneware and finished with single-origin dark cocoa.',
    notes: ['Bittersweet Cocoa', 'Sweet Cream', 'Roasted Almond'],
    origin: 'Baba Budangiri',
    roast: 'Medium-Dark',
    volume: '180 ml',
    featured: true,
    image: '/images/velvet-cappuccino.svg',
    alt: 'Velvet Cappuccino with thick ivory microfoam and cocoa dusting in mocha stoneware',
    has3DModel: true,
    showcase: {
      vessel: 'cappuccino',
      accentColor: '#d5bd96',
      liquidColor: '#5a3922',
      foamColor: '#f1e5d1',
      cupColor: '#5a3d2e',
      showSteam: true,
    },
  },
  {
    id: 'noir-signature-latte',
    name: 'Noir Signature Latte',
    category: 'Signature Coffee',
    tags: ['Signature Coffee', 'Hot Coffee'],
    group: 'coffee',
    priceInr: 360,
    bestseller: true,
    shortDescription: 'Double ristretto folded into velvety microfoam and roasted jaggery.',
    description:
      'Our house emblem. A slow-extracted double ristretto from high-altitude Chikmagalur Arabica balanced with silky steamed milk, botanical rosetta art, and a whisper of caramelized palm jaggery.',
    notes: ['Dark Cocoa', 'Toasted Hazelnut', 'Caramelized Jaggery'],
    origin: 'Chikmagalur, Karnataka',
    roast: 'Medium-Dark',
    volume: '240 ml',
    featured: true,
    image: '/images/noir-signature-latte.svg',
    alt: 'Noir Signature Latte featuring botanical rosetta latte art in bronze-trimmed obsidian ceramic',
    has3DModel: true,
    showcase: {
      vessel: 'latte',
      accentColor: '#c39d72',
      liquidColor: '#6d472c',
      foamColor: '#e8d7bd',
      cupColor: '#251e1a',
      showSteam: true,
    },
  },
  {
    id: 'dark-mocha',
    name: 'Dark Mocha',
    category: 'Signature Coffee',
    tags: ['Signature Coffee', 'Hot Coffee'],
    group: 'coffee',
    priceInr: 390,
    shortDescription: '70% Belgian couverture melted into espresso with cream & chocolate curls.',
    description:
      'Crafted with house-tempered dark chocolate ganache rather than syrups. Bold espresso cuts cleanly through rich cocoa butter, served in heavy stoneware crowned with cream and dark chocolate shavings.',
    notes: ['Belgian Ganache', 'Espresso Crema', 'Orange Zest'],
    origin: 'Coorg Estate',
    roast: 'Dark Roast',
    volume: '250 ml',
    featured: true,
    image: '/images/dark-mocha.svg',
    alt: 'Dark Mocha topped with whipped cream and shaved Belgian dark chocolate curls',
    has3DModel: true,
    showcase: {
      vessel: 'mocha',
      accentColor: '#b57b52',
      liquidColor: '#2d1a11',
      foamColor: '#c9a684',
      cupColor: '#341f15',
      showSteam: true,
    },
  },
  {
    id: 'brown-sugar-cold-brew',
    name: 'Brown Sugar Cold Brew',
    category: 'Signature Coffee',
    tags: ['Signature Coffee', 'Cold Coffee'],
    group: 'coffee',
    priceInr: 340,
    bestseller: true,
    shortDescription: '18-hour slow immersion steeped with charred muscovado & crystal ice.',
    description:
      'Coarse-ground estate beans steeped cold for eighteen hours to yield remarkably low acidity and natural chocolate sweetness, poured over crystal ice with spiced muscovado reduction and cold milk cloud.',
    notes: ['Smoked Muscovado', 'Black Cherry', 'Cinnamon Bark'],
    origin: 'Araku Valley',
    roast: 'Medium Roast',
    volume: '300 ml',
    featured: true,
    image: '/images/brown-sugar-cold-brew.svg',
    alt: 'Layered Brown Sugar Cold Brew in a tall crystal glass with ice and condensation',
    has3DModel: true,
    showcase: {
      vessel: 'cold-brew',
      accentColor: '#c58f55',
      liquidColor: '#3a2011',
      foamColor: '#a87c54',
      cupColor: '#241b15',
      showSteam: false,
    },
  },
  {
    id: 'vanilla-bean-flat-white',
    name: 'Vanilla Bean Flat White',
    category: 'Signature Coffee',
    tags: ['Signature Coffee', 'Hot Coffee'],
    group: 'coffee',
    priceInr: 350,
    shortDescription: 'Velvet ristretto microfoam infused with real Madagascar vanilla pod.',
    description:
      'Two velvety ristretto shots married with thin, glossy microfoam and steeped whole-pod Madagascar Bourbon vanilla—served in low, wide warm cream porcelain.',
    notes: ['Bourbon Vanilla', 'Toffee', 'Silky Cream'],
    origin: 'Biligirirangan Hills',
    roast: 'Medium',
    volume: '190 ml',
    featured: true,
    image: '/images/vanilla-bean-flat-white.svg',
    alt: 'Vanilla Bean Flat White with tulip microfoam art in warm cream coupe porcelain',
    has3DModel: true,
    showcase: {
      vessel: 'flat-white',
      accentColor: '#e0c9a3',
      liquidColor: '#764e32',
      foamColor: '#f3eadb',
      cupColor: '#dfd5c7',
      showSteam: true,
    },
  },

  /* ===================== BAKERY COLLECTION (5) ===================== */
  {
    id: 'butter-croissant',
    name: 'Butter Croissant',
    category: 'Bakery',
    tags: ['Bakery'],
    group: 'food',
    priceInr: 280,
    bestseller: true,
    shortDescription: 'Three-day fermented 27-layer laminated cultured butter pastry.',
    description:
      'Crisp honeycomb exterior giving way to a tender, fragrant crumb crafted with European cultured butter and stone-milled flour. Served warm alongside your espresso.',
    notes: ['Cultured Butter', 'Honeycomb Crumb', 'Toasted Brioche'],
    featured: true,
    image: '/images/butter-croissant.svg',
    alt: 'Golden flaky Classic Butter Croissant with delicate crumbs on dark stoneware',
    has3DModel: true,
    showcase: {
      vessel: 'pastry',
      accentColor: '#d4a76a',
      liquidColor: '#9c6c39',
      foamColor: '#e7c694',
      cupColor: '#1b1714',
      showSteam: false,
    },
  },
  {
    id: 'chocolate-croissant',
    name: 'Chocolate Croissant',
    category: 'Bakery',
    tags: ['Bakery'],
    group: 'food',
    priceInr: 320,
    shortDescription: 'Flaky pain au chocolat folded around twin batons of 70% dark cacao.',
    description:
      'Laminated French butter dough encasing two generous ribbons of bittersweet Belgian dark chocolate, baked to a shatteringly crisp mahogany finish.',
    notes: ['70% Dark Chocolate', 'Flaky Pastry', 'Warm Butter'],
    featured: false,
    image: '/images/chocolate-croissant.svg',
    alt: 'Chocolate Croissant pain au chocolat showing dark melted chocolate inside flaky layers',
    has3DModel: false,
    showcase: {
      vessel: 'pastry',
      accentColor: '#b57b52',
      liquidColor: '#2c170c',
      foamColor: '#d5bd96',
      cupColor: '#1b1714',
      showSteam: false,
    },
  },
  {
    id: 'almond-croissant',
    name: 'Almond Croissant',
    category: 'Bakery',
    tags: ['Bakery'],
    group: 'food',
    priceInr: 340,
    shortDescription: 'Twice-baked croissant filled with roasted almond frangipane.',
    description:
      'Brushed with delicate vanilla-rum syrup, generously filled with house-ground almond frangipane, crowned with toasted flaked almonds and snowed sugar.',
    notes: ['Roasted Almond', 'Frangipane', 'Snowed Sugar'],
    featured: false,
    image: '/images/almond-croissant.svg',
    alt: 'Twice-baked Almond Croissant topped with toasted sliced almonds and icing sugar',
    has3DModel: false,
    showcase: {
      vessel: 'pastry',
      accentColor: '#d5bd96',
      liquidColor: '#8d643c',
      foamColor: '#efe5d4',
      cupColor: '#1b1714',
      showSteam: false,
    },
  },
  {
    id: 'cinnamon-roll',
    name: 'Cinnamon Roll',
    category: 'Bakery',
    tags: ['Bakery'],
    group: 'food',
    priceInr: 310,
    shortDescription: 'Warm brioche swirl glazed with Ceylon cinnamon & mascarpone icing.',
    description:
      'Soft cardamom-kissed brioche rolled tightly with dark brown sugar and fragrant Ceylon cinnamon, finished warm with velvety whipped mascarpone cream glaze.',
    notes: ['Ceylon Cinnamon', 'Brown Sugar', 'Mascarpone Glaze'],
    featured: false,
    image: '/images/cinnamon-roll.svg',
    alt: 'Warm spiraled Cinnamon Roll drizzled with silky mascarpone icing',
    has3DModel: false,
    showcase: {
      vessel: 'pastry',
      accentColor: '#c39d72',
      liquidColor: '#6d3f1f',
      foamColor: '#f5ede0',
      cupColor: '#1b1714',
      showSteam: false,
    },
  },
  {
    id: 'blueberry-muffin',
    name: 'Blueberry Muffin',
    category: 'Bakery',
    tags: ['Bakery'],
    group: 'food',
    priceInr: 260,
    shortDescription: 'Bursting wild blueberries beneath a crisp demerara streusel crown.',
    description:
      'Moist cultured-buttermilk crumb studded with macerated wild blueberries and subtle lemon zest, baked high-domed with golden brown butter crumble.',
    notes: ['Wild Blueberry', 'Lemon Zest', 'Demerara Crumb'],
    featured: false,
    image: '/images/blueberry-muffin.svg',
    alt: 'High-domed Blueberry Muffin with golden streusel crumb and fresh wild blueberries',
    has3DModel: false,
    showcase: {
      vessel: 'pastry',
      accentColor: '#9c83a6',
      liquidColor: '#45314d',
      foamColor: '#e2d4be',
      cupColor: '#1b1714',
      showSteam: false,
    },
  },

  /* ===================== DESSERTS COLLECTION (5) ===================== */
  {
    id: 'belgian-chocolate-tart',
    name: 'Belgian Chocolate Tart',
    category: 'Desserts',
    tags: ['Desserts'],
    group: 'food',
    priceInr: 420,
    bestseller: true,
    shortDescription: 'Crisp cacao pâte sucrée filled with glossy 72% dark ganache.',
    description:
      'Baked fresh each morning in our pastry kitchen. A delicate cocoa butter crust holds mirror-glazed Belgian dark ganache with a whisper of flaky Maldon sea salt.',
    notes: ['72% Dark Cacao', 'Sea Salt', 'Toasted Butter'],
    featured: true,
    image: '/images/belgian-chocolate-tart.svg',
    alt: 'Glossy dark Belgian Chocolate Tart on a matte black slate plate with gold leaf',
    has3DModel: true,
    showcase: {
      vessel: 'pastry',
      accentColor: '#a98155',
      liquidColor: '#23140e',
      foamColor: '#d5bd96',
      cupColor: '#161311',
      showSteam: false,
    },
  },
  {
    id: 'chocolate-lava-cake',
    name: 'Chocolate Lava Cake',
    category: 'Desserts',
    tags: ['Desserts'],
    group: 'food',
    priceInr: 440,
    bestseller: true,
    shortDescription: 'Warm dark fondant cake revealing a molten Belgian chocolate core.',
    description:
      'Baked to order so the tender bittersweet sponge yields effortlessly to a silky river of warm 70% dark chocolate, dusted lightly with Dutch cocoa.',
    notes: ['Molten Core', 'Dark Sponge', 'Warm Vanilla'],
    featured: false,
    image: '/images/chocolate-lava-cake.svg',
    alt: 'Warm Chocolate Lava Cake oozing glossy dark molten chocolate ganache',
    has3DModel: false,
    showcase: {
      vessel: 'pastry',
      accentColor: '#a98155',
      liquidColor: '#1f0e07',
      foamColor: '#d5bd96',
      cupColor: '#161311',
      showSteam: false,
    },
  },
  {
    id: 'new-york-cheesecake',
    name: 'New York Cheesecake',
    category: 'Desserts',
    tags: ['Desserts'],
    group: 'food',
    priceInr: 390,
    shortDescription: 'Dense velvet baked cream cheese slice on toasted biscuit crust.',
    description:
      'Slowly water-bath baked for an impossibly smooth, tangy-rich cream cheese custard balanced by a crisp cinnamon-butter digestive base.',
    notes: ['Cream Cheese', 'Vanilla Bean', 'Biscuit Crust'],
    featured: false,
    image: '/images/new-york-cheesecake.svg',
    alt: 'Creamy slice of baked New York Cheesecake with crisp golden biscuit base',
    has3DModel: false,
    showcase: {
      vessel: 'pastry',
      accentColor: '#e0c9a3',
      liquidColor: '#cbb48c',
      foamColor: '#f7efe3',
      cupColor: '#161311',
      showSteam: false,
    },
  },
  {
    id: 'tiramisu',
    name: 'Tiramisu',
    category: 'Desserts',
    tags: ['Desserts'],
    group: 'food',
    priceInr: 430,
    shortDescription: 'Espresso-soaked savoiardi layered with whipped mascarpone & cocoa.',
    description:
      'Our signature dessert crafted with freshly pulled NOIR & BEAN double espresso, airy Italian mascarpone cream, and a generous veil of bittersweet cacao.',
    notes: ['Mascarpone', 'House Espresso', 'Dark Cocoa'],
    featured: false,
    image: '/images/tiramisu.svg',
    alt: 'Layered Italian Tiramisu square dusted thickly with rich dark cocoa powder',
    has3DModel: false,
    showcase: {
      vessel: 'pastry',
      accentColor: '#b58a58',
      liquidColor: '#4c2c16',
      foamColor: '#f2e8d9',
      cupColor: '#161311',
      showSteam: false,
    },
  },
  {
    id: 'red-velvet-slice',
    name: 'Red Velvet Cake',
    category: 'Desserts',
    tags: ['Desserts'],
    group: 'food',
    priceInr: 380,
    shortDescription: 'Velvety crimson cocoa sponge stacked with silky cream cheese frosting.',
    description:
      'Delicate buttermilk-cocoa crumb tinted naturally deep crimson and layered cleanly with whipped Madagascar vanilla cream cheese frosting.',
    notes: ['Velvet Cocoa', 'Cream Cheese', 'Vanilla Frosting'],
    featured: false,
    image: '/images/red-velvet-slice.svg',
    alt: 'Layered Red Velvet Cake slice with smooth white cream cheese frosting',
    has3DModel: false,
    showcase: {
      vessel: 'pastry',
      accentColor: '#9e3e3b',
      liquidColor: '#6d1f1e',
      foamColor: '#f5efe6',
      cupColor: '#161311',
      showSteam: false,
    },
  },

  /* ===================== SAVOURY COLLECTION (5) ===================== */
  {
    id: 'gourmet-veg-sandwich',
    name: 'Gourmet Vegetable Sandwich',
    category: 'Savoury',
    tags: ['Savoury'],
    group: 'food',
    priceInr: 360,
    shortDescription: 'Charred zucchini, heirloom tomato, pesto & microgreens on sourdough.',
    description:
      'Pressed artisan country sourdough layered with basil-walnut pesto, roasted Mediterranean vegetables, crisp rocket leaves, and aged provolone.',
    notes: ['Basil Pesto', 'Roasted Veg', 'Country Sourdough'],
    featured: false,
    image: '/images/gourmet-veg-sandwich.svg',
    alt: 'Toasted Gourmet Veg Sandwich on sourdough showing fresh vegetables and pesto',
    has3DModel: false,
    showcase: {
      vessel: 'pastry',
      accentColor: '#8f9e6c',
      liquidColor: '#4c5736',
      foamColor: '#d9c5a2',
      cupColor: '#161311',
      showSteam: false,
    },
  },
  {
    id: 'grilled-cheese-sandwich',
    name: 'Grilled Cheese Sandwich',
    category: 'Savoury',
    tags: ['Savoury'],
    group: 'food',
    priceInr: 340,
    bestseller: true,
    shortDescription: 'Aged cheddar, gruyère & caramelized shallots toasted in herb butter.',
    description:
      'Three-cheese blend melted slowly inside thick-cut milk sourdough brushed with garlic-thyme cultured butter for an irresistible golden crunch.',
    notes: ['Aged Cheddar', 'Gruyère', 'Caramelized Shallot'],
    featured: false,
    image: '/images/grilled-cheese-sandwich.svg',
    alt: 'Golden Grilled Cheese Sandwich sliced to reveal melted cheddar and gruyère',
    has3DModel: false,
    showcase: {
      vessel: 'pastry',
      accentColor: '#d4a76a',
      liquidColor: '#b57b28',
      foamColor: '#f0d7a0',
      cupColor: '#161311',
      showSteam: false,
    },
  },
  {
    id: 'paneer-croissant-sandwich',
    name: 'Paneer Croissant Sandwich',
    category: 'Savoury',
    tags: ['Savoury'],
    group: 'food',
    priceInr: 390,
    shortDescription: 'Smoked malai paneer, spiced chutney & crisp lettuce in flaky croissant.',
    description:
      'A signature café fusion. Flaky warm butter croissant split and layered with herb-seared cottage cheese, pickled red onions, and smoky roasted-pepper aioli.',
    notes: ['Smoked Paneer', 'Butter Croissant', 'Pepper Aioli'],
    featured: false,
    image: '/images/paneer-croissant-sandwich.svg',
    alt: 'Paneer Croissant Sandwich packed with seared paneer, crisp greens, and spiced aioli',
    has3DModel: false,
    showcase: {
      vessel: 'pastry',
      accentColor: '#c9884e',
      liquidColor: '#8d5326',
      foamColor: '#eedcb9',
      cupColor: '#161311',
      showSteam: false,
    },
  },
  {
    id: 'artisan-toast',
    name: 'Artisan Toast',
    category: 'Savoury',
    tags: ['Savoury'],
    group: 'food',
    priceInr: 310,
    shortDescription: 'Charred levain topped with whipped ricotta, avocado & toasted seeds.',
    description:
      'Thick hand-sliced naturally leavened country loaf toasted crisp, finished with lemon-whipped ricotta, sliced avocado, chili oil drizzle, and sesame dukkah.',
    notes: ['Whipped Ricotta', 'Sourdough', 'Toasted Dukkah'],
    featured: false,
    image: '/images/artisan-toast.svg',
    alt: 'Artisan Sourdough Toast topped with whipped ricotta, avocado, and seeds',
    has3DModel: false,
    showcase: {
      vessel: 'pastry',
      accentColor: '#98a67c',
      liquidColor: '#5c6a43',
      foamColor: '#ece1cc',
      cupColor: '#161311',
      showSteam: false,
    },
  },
  {
    id: 'mushroom-cheese-toast',
    name: 'Mushroom and Cheese Toast',
    category: 'Savoury',
    tags: ['Savoury'],
    group: 'food',
    priceInr: 370,
    shortDescription: 'Thyme-sautéed wild mushrooms & melted fontina on garlic brioche.',
    description:
      'Earthy cremini and shiitake mushrooms seared in browned butter and fresh thyme, piled atop warm toasted brioche beneath bubbling fontina and cracked black pepper.',
    notes: ['Wild Mushrooms', 'Fontina Cheese', 'Brown Butter Thyme'],
    featured: false,
    image: '/images/mushroom-cheese-toast.svg',
    alt: 'Mushroom and Cheese Toast with sautéed thyme mushrooms and bubbling melted cheese',
    has3DModel: false,
    showcase: {
      vessel: 'pastry',
      accentColor: '#a98155',
      liquidColor: '#4c3422',
      foamColor: '#e0c9a3',
      cupColor: '#161311',
      showSteam: false,
    },
  },
];

export const MENU_CATEGORIES: MenuCategory[] = [
  'All',
  'Signature Coffee',
  'Espresso',
  'Hot Coffee',
  'Cold Coffee',
  'Bakery',
  'Desserts',
  'Savoury',
];
