export type GalleryCategory = 'All' | 'Architecture' | 'Craft' | 'Pours' | 'Pastry';

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  category: Exclude<GalleryCategory, 'All'>;
  image: string;
  aspect: 'landscape' | 'portrait' | 'wide';
  alt: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'atelier-bar',
    title: 'The Main Espresso Bar',
    caption: 'Fluted dark walnut, antique bronze pendants, and warm evening illumination.',
    category: 'Architecture',
    image: '/images/cafe-interior.svg',
    aspect: 'wide',
    alt: 'NOIR & BEAN luxury dark specialty coffee bar interior with brass espresso machine and warm pendants',
  },
  {
    id: 'roasting-drum',
    title: 'Small-Batch Bronze Roasting',
    caption: 'Every lot is roasted in small batches to protect aromatic oils and origin nuance.',
    category: 'Craft',
    image: '/images/roasting-craft.svg',
    aspect: 'landscape',
    alt: 'Freshly roasted dark espresso beans tumbling in an antique bronze coffee roaster drum',
  },
  {
    id: 'pour-over-ritual',
    title: 'Slow Pour-Over Ritual',
    caption: 'Measured gooseneck extraction celebrating patience, temperature, and bloom.',
    category: 'Craft',
    image: '/images/pour-over-ritual.svg',
    aspect: 'landscape',
    alt: 'Brass gooseneck kettle pouring steaming hot water into a glass dripper',
  },
  {
    id: 'signature-latte-art',
    title: 'Noir Signature Pour',
    caption: 'Silky microfoam rosetta poured into custom matte obsidian stoneware.',
    category: 'Pours',
    image: '/images/noir-signature-latte.svg',
    aspect: 'landscape',
    alt: 'Rosetta latte art in a matte black ceramic cup on dark walnut',
  },
  {
    id: 'double-espresso-shot',
    title: 'Golden Crema Study',
    caption: '9-bar precision extraction crowned with rich tiger-striped crema.',
    category: 'Pours',
    image: '/images/double-espresso.svg',
    aspect: 'landscape',
    alt: 'Double espresso shot with dark golden crema in a sculpted black demitasse cup',
  },
  {
    id: 'cold-brew-crystal',
    title: '18-Hour Cold Immersion',
    caption: 'Brown sugar reduction cascading slowly through crystal-clear cold brew.',
    category: 'Pours',
    image: '/images/brown-sugar-cold-brew.svg',
    aspect: 'landscape',
    alt: 'Layered brown sugar cold brew coffee in a cut crystal glass with ice',
  },
  {
    id: 'chocolate-tart-plate',
    title: '72% Belgian Ganache',
    caption: 'Tempered dark chocolate tart finished with delicate sea salt and gold leaf.',
    category: 'Pastry',
    image: '/images/belgian-chocolate-tart.svg',
    aspect: 'landscape',
    alt: 'Glossy dark Belgian chocolate tart on a matte black slate plate',
  },
  {
    id: 'laminated-croissant',
    title: 'Morning Lamination',
    caption: 'Three-day fermented butter croissant baked golden before doors open.',
    category: 'Pastry',
    image: '/images/butter-croissant.svg',
    aspect: 'landscape',
    alt: 'Flaky golden artisan butter croissant on a dark ceramic plate',
  },
  {
    id: 'dark-mocha-detail',
    title: 'House-Tempered Mocha',
    caption: 'Velvet dark chocolate shavings settling over aromatic espresso foam.',
    category: 'Pours',
    image: '/images/dark-mocha.svg',
    aspect: 'landscape',
    alt: 'Decadent dark mocha coffee topped with dark chocolate shavings',
  },
];

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'All',
  'Architecture',
  'Craft',
  'Pours',
  'Pastry',
];

/* ==========================================================================
   Dedicated Gallery Page Archive (Prompt 22)
   Kept separate so Homepage & Experience shared gallery remains unchanged.
   ========================================================================== */

export type GalleryPageCategory =
  | 'All'
  | 'Coffee'
  | 'Food & Desserts'
  | 'Craftsmanship'
  | 'Interiors'
  | 'Café Moments';

export interface GalleryArchiveItem {
  id: string;
  title: string;
  category: Exclude<GalleryPageCategory, 'All'>;
  image: string;
  alt: string;
  description: string;
  layout: 'wide' | 'tall' | 'square' | 'landscape';
}

export const GALLERY_PAGE_CATEGORIES: GalleryPageCategory[] = [
  'All',
  'Coffee',
  'Food & Desserts',
  'Craftsmanship',
  'Interiors',
  'Café Moments',
];

export const GALLERY_PAGE_ITEMS: GalleryArchiveItem[] = [
  {
    id: 'gal-espresso-bar',
    title: 'The Main Espresso Bar',
    category: 'Interiors',
    image: '/images/cafe-interior.svg',
    alt: 'Fluted dark walnut coffee bar illuminated by warm bronze pendant lights',
    description: 'Dark stone counter planes, fluted walnut panelling, and warm architectural pools of light.',
    layout: 'wide',
  },
  {
    id: 'gal-double-espresso',
    title: 'Double Espresso Crema',
    category: 'Coffee',
    image: '/images/double-espresso.svg',
    alt: 'Double Espresso crowned with golden tiger-striped crema in dark demitasse',
    description: 'Rich golden-brown crema inside pre-warmed matte obsidian ceramic.',
    layout: 'square',
  },
  {
    id: 'gal-signature-latte',
    title: 'Noir Signature Latte',
    category: 'Coffee',
    image: '/images/noir-signature-latte.svg',
    alt: 'Noir Signature Latte with silky rosetta latte art in stoneware',
    description: 'Balanced espresso and silky microfoam finished with delicate rosetta detail.',
    layout: 'landscape',
  },
  {
    id: 'gal-roasting-craft',
    title: 'Small-Batch Roasting Study',
    category: 'Craftsmanship',
    image: '/images/roasting-craft.svg',
    alt: 'Freshly roasted dark specialty coffee beans beneath warm directional lighting',
    description: 'Carefully roasted beans prepared to express natural aroma and chocolate depth.',
    layout: 'wide',
  },
  {
    id: 'gal-pour-over',
    title: 'Slow Pour-Over Ritual',
    category: 'Craftsmanship',
    image: '/images/pour-over-ritual.svg',
    alt: 'Steady pour-over coffee extraction ritual in moody espresso light',
    description: 'Measured blooming and steady hand-poured control in quiet rhythm.',
    layout: 'tall',
  },
  {
    id: 'gal-velvet-cappuccino',
    title: 'Velvet Cappuccino',
    category: 'Coffee',
    image: '/images/velvet-cappuccino.svg',
    alt: 'Velvet Cappuccino topped with thick microfoam and subtle cocoa dusting',
    description: 'Rounded stoneware holding dense microfoam and warm dark cocoa notes.',
    layout: 'square',
  },
  {
    id: 'gal-cold-brew',
    title: 'Brown Sugar Cold Brew',
    category: 'Coffee',
    image: '/images/brown-sugar-cold-brew.svg',
    alt: 'Layered Brown Sugar Cold Brew in tall crystal glass with ice cubes',
    description: 'Slow-steeped chilled coffee layered with amber sweetness over crystal ice.',
    layout: 'landscape',
  },
  {
    id: 'gal-dark-mocha',
    title: 'Dark Mocha',
    category: 'Coffee',
    image: '/images/dark-mocha.svg',
    alt: 'Dark Mocha finished with velvet cream and dark chocolate shavings',
    description: 'Rich chocolate espresso presented in heavy dark stoneware.',
    layout: 'landscape',
  },
  {
    id: 'gal-butter-croissant',
    title: 'Butter Croissant',
    category: 'Food & Desserts',
    image: '/images/butter-croissant.svg',
    alt: 'Golden flaky laminated Butter Croissant on dark stoneware',
    description: 'Crisp laminated layers baked golden beside morning espresso.',
    layout: 'square',
  },
  {
    id: 'gal-chocolate-croissant',
    title: 'Chocolate Croissant',
    category: 'Food & Desserts',
    image: '/images/chocolate-croissant.svg',
    alt: 'Chocolate Croissant showing flaky layers and dark chocolate filling',
    description: 'Pain au chocolat folded around rich dark cacao batons.',
    layout: 'landscape',
  },
  {
    id: 'gal-cinnamon-roll',
    title: 'Cinnamon Roll',
    category: 'Food & Desserts',
    image: '/images/cinnamon-roll.svg',
    alt: 'Warm spiraled Cinnamon Roll drizzled with velvety mascarpone icing',
    description: 'Fragrant brioche swirl finished with smooth cream glaze.',
    layout: 'landscape',
  },
  {
    id: 'gal-chocolate-tart',
    title: 'Belgian Chocolate Tart',
    category: 'Food & Desserts',
    image: '/images/belgian-chocolate-tart.svg',
    alt: 'Glossy dark Belgian Chocolate Tart on matte slate plate',
    description: 'Mirror-glazed dark ganache resting inside a crisp cacao crust.',
    layout: 'wide',
  },
  {
    id: 'gal-cheesecake',
    title: 'New York Cheesecake',
    category: 'Food & Desserts',
    image: '/images/new-york-cheesecake.svg',
    alt: 'Smooth slice of baked New York Cheesecake with crisp golden crust',
    description: 'Velvety slow-baked cream cheese custard on toasted biscuit base.',
    layout: 'square',
  },
  {
    id: 'gal-tiramisu',
    title: 'House Espresso Tiramisu',
    category: 'Food & Desserts',
    image: '/images/tiramisu.svg',
    alt: 'Layered Tiramisu dusted thickly with bittersweet dark cocoa',
    description: 'Classic Italian layers lifted by freshly pulled house espresso.',
    layout: 'landscape',
  },
  {
    id: 'gal-grilled-cheese',
    title: 'Grilled Cheese Sandwich',
    category: 'Food & Desserts',
    image: '/images/grilled-cheese-sandwich.svg',
    alt: 'Golden toasted Grilled Cheese Sandwich with melted cheddar and gruyère',
    description: 'Toasted herb-butter sourdough stacked with rich melted cheeses.',
    layout: 'landscape',
  },
  {
    id: 'gal-flat-white-moment',
    title: 'Quiet Morning Flat White',
    category: 'Café Moments',
    image: '/images/vanilla-bean-flat-white.svg',
    alt: 'Vanilla Bean Flat White served in warm cream coupe porcelain',
    description: 'An unhurried pause framed by warm porcelain and delicate microfoam.',
    layout: 'landscape',
  },
  {
    id: 'gal-toast-moment',
    title: 'Afternoon Savoury Pause',
    category: 'Café Moments',
    image: '/images/mushroom-cheese-toast.svg',
    alt: 'Warm Mushroom and Cheese Toast plated for an afternoon cafe pause',
    description: 'Comforting savoury toast served warmly alongside afternoon coffee.',
    layout: 'square',
  },
  {
    id: 'gal-almond-moment',
    title: 'Evening Bakery Table',
    category: 'Café Moments',
    image: '/images/almond-croissant.svg',
    alt: 'Twice-baked Almond Croissant topped with toasted sliced almonds',
    description: 'Flaky almond frangipane pastry ready for lingering conversation.',
    layout: 'landscape',
  },
];
