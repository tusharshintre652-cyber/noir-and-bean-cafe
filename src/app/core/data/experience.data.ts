export interface StoryShot {
  code: string;
  label: string;
  title: string;
  description: string;
  image: string;
  alt: string;
}

export interface FoodShot {
  code: string;
  label: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  secondaryImage?: string;
  secondaryAlt?: string;
}

export const SPACE_SHOTS: StoryShot[] = [
  {
    code: 'Shot 01',
    label: 'The Coffee Bar',
    title: 'Stone Counter & Warm Pendants',
    description:
      'Dark stone counter planes, fluted walnut cabinetry, matte espresso hardware, and pools of warm 3000K pendant light anchored by deliberate symmetry.',
    image: '/images/cafe-interior.svg',
    alt: 'Wide architectural view of the NOIR & BEAN coffee bar counter and warm pendants',
  },
  {
    code: 'Shot 02',
    label: 'The Seating Experience',
    title: 'Designed for Unhurried Comfort',
    description:
      'Low ambient lighting, natural dark timber tables, and quiet upholstery crafted to support focused mornings and unhurried evening conversations.',
    image: '/images/roasting-craft.svg',
    alt: 'Warm atmospheric textures and dark wood cafe environment',
  },
  {
    code: 'Shot 03',
    label: 'The Details',
    title: 'Stoneware, Bronze & Texture',
    description:
      'Tactile matte ceramics, restrained antique bronze trim, and ash-stone surfaces selected for quiet depth and enduring character.',
    image: '/images/double-espresso.svg',
    alt: 'Close-up ceramic cup detail with warm directional highlight',
  },
];

export const COFFEE_RITUAL_SHOTS: StoryShot[] = [
  {
    code: 'Shot 01',
    label: 'Espresso Extraction',
    title: 'Dark Stream & Golden Crema',
    description:
      'Concentrated extraction timed for natural aroma, balanced sweetness, and dense tiger-striped crema with subtle surface reflections.',
    image: '/images/double-espresso.svg',
    alt: 'Macro study of rich double espresso extraction with golden crema',
  },
  {
    code: 'Shot 02',
    label: 'Milk Texturing',
    title: 'Fine Microfoam & Gentle Steam',
    description:
      'Steamed milk calibrated for glossy, velvety microfoam texture—quietly warmed to complement espresso without overpowering nuance.',
    image: '/images/pour-over-ritual.svg',
    alt: 'Close-up coffee preparation ritual showing warm steam and pour control',
  },
  {
    code: 'Shot 03',
    label: 'Latte Art',
    title: 'Balanced Pour & Integration',
    description:
      'Steady hand-poured integration weaving bright microfoam naturally across rich espresso crema inside a pre-warmed ceramic cup.',
    image: '/images/noir-signature-latte.svg',
    alt: 'Finished signature latte displaying rosetta microfoam integration',
  },
  {
    code: 'Shot 04',
    label: 'The Finished Cup',
    title: 'Individual Vessels, Served Calmly',
    description:
      'Whether dark stoneware espresso, mocha ceramic cappuccino, or chilled crystal cold brew—every beverage arrives with its own visual character.',
    image: '/images/brown-sugar-cold-brew.svg',
    alt: 'Chilled layered Brown Sugar Cold Brew in crystal glass with ice',
  },
];

export const FOOD_EXPERIENCE_SHOTS: FoodShot[] = [
  {
    code: 'Shot 01',
    label: 'Freshly Baked',
    title: 'Golden Flaky Croissant',
    description:
      'Crisp laminated layers, warm golden crust, and delicate butter aroma baked fresh to pair effortlessly beside morning espresso.',
    image: '/images/butter-croissant.svg',
    alt: 'Golden flaky Butter Croissant on dark ceramic plate',
  },
  {
    code: 'Shot 02',
    label: 'The Dessert',
    title: 'Belgian Chocolate Tart',
    description:
      'Glossy dark chocolate ganache inside a crisp cacao crust—rich, balanced, and finished with restrained minimalism.',
    image: '/images/belgian-chocolate-tart.svg',
    alt: 'Glossy dark Belgian Chocolate Tart on matte slate plate',
  },
  {
    code: 'Shot 03',
    label: 'The Perfect Pairing',
    title: 'Cappuccino & Chocolate Croissant',
    description:
      'Velvety microfoam cappuccino placed beside warm pain au chocolat for an unhurried afternoon table composition.',
    image: '/images/velvet-cappuccino.svg',
    alt: 'Velvet Cappuccino in warm mocha stoneware',
    secondaryImage: '/images/chocolate-croissant.svg',
    secondaryAlt: 'Flaky Chocolate Croissant with dark chocolate layers',
  },
];
