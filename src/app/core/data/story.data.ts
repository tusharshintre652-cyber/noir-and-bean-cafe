export interface ArtOfCoffeeStep {
  index: string;
  label: string;
  title: string;
  description: string;
  image: string;
  alt: string;
}

export interface BrandValue {
  index: string;
  title: string;
  description: string;
}

export const ART_OF_COFFEE_STEPS: ArtOfCoffeeStep[] = [
  {
    index: '01',
    label: 'The Beans',
    title: 'Selected for Aroma & Depth',
    description:
      'Every cup begins with thoughtfully sourced beans chosen for natural sweetness, nuanced aromatics, and balanced body—roasted with restraint to preserve origin character.',
    image: '/images/roasting-craft.svg',
    alt: 'Freshly roasted specialty coffee beans catching warm directional light',
  },
  {
    index: '02',
    label: 'The Craft',
    title: 'Precision Extraction & Texture',
    description:
      'From measured grind calibration and water temperature to patient blooming and silky milk texturing, every pour follows deliberate hospitality discipline.',
    image: '/images/pour-over-ritual.svg',
    alt: 'Slow pour-over coffee extraction ritual in moody warm studio lighting',
  },
  {
    index: '03',
    label: 'The Finish',
    title: 'Presented to Be Savoured',
    description:
      'Balanced crema, tactile stoneware, and quiet presentation come together in the final cup—inviting you to slow down and notice every subtle flavour note.',
    image: '/images/noir-signature-latte.svg',
    alt: 'Finished signature latte presented in matte dark stoneware',
  },
];

export const BRAND_VALUES: BrandValue[] = [
  {
    index: '01',
    title: 'Craftsmanship',
    description:
      'Every detail—from grind size and milk temperature to ceramic thickness—is handled with calm precision and respect for the ingredient.',
  },
  {
    index: '02',
    title: 'Quality',
    description:
      'We prioritize seasonal flavour clarity, fresh daily baking, and consistency across every morning espresso and evening pour.',
  },
  {
    index: '03',
    title: 'Hospitality',
    description:
      'Unrushed, warm, and attentive service that welcomes solo mornings, quiet work hours, and lingering conversations alike.',
  },
  {
    index: '04',
    title: 'Atmosphere',
    description:
      'Deep espresso shadows, warm bronze light, and restrained architectural forms designed to help the outside world soften.',
  },
];
