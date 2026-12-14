import type { Product } from '../types';

export interface PerfumeBundle {
  id: string;
  slug: string;
  title: string;
  collection: 'men' | 'women' | 'unisex';
  collectionLabel: string;
  tagline: string;
  scentSlugs: string[];
  scentNames: string[];
  fallbackPricePkr: number;
  fallbackCompareAtPkr: number;
  image: string;
  imageAlt: string;
  imagePosition?: string;
  badgeText?: string;
  isHotSelling?: boolean;
}

export const PERFUME_BUNDLES: PerfumeBundle[] = [
  {
    id: 'bundle-mens-signature-trio',
    slug: 'mens-signature-trio',
    title: "Men's Signature Trio",
    collection: 'men',
    collectionLabel: "Men's Collection",
    tagline: 'Crisp athletic citrus, smoky midnight depth, and tailored evening leather in three 50ml bottles.',
    scentSlugs: ['pure-sport', 'shadow-x', 'gentlemen'],
    scentNames: ['Pure Sport', 'Shadow X', 'Gentlemen'],
    fallbackPricePkr: 8100,
    fallbackCompareAtPkr: 16200,
    image: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.14.32_PM__1__8f0d9cbb.jpeg',
    imageAlt: "Al Fajr Scents Men's Signature Trio Bundle — Pure Sport, Shadow, and Gentlemen 50ml bottles",
    imagePosition: 'object-[50%_76%]',
    badgeText: 'Hot Selling',
    isHotSelling: true,
  },
  {
    id: 'bundle-womens-gift-box-trio',
    slug: 'womens-gift-box-trio',
    title: "Women's Gift Box Trio",
    collection: 'women',
    collectionLabel: "Women's Collection",
    tagline: 'Sapphire coastal mist and blush Damascus rose paired with our signature matte-black gilded box.',
    scentSlugs: ['blu-mare', 'sabaya-rose', 'rose-whisper'],
    scentNames: ['Blu Mare', 'Sabaya Rose', 'Rose Whisper'],
    fallbackPricePkr: 7500,
    fallbackCompareAtPkr: 15000,
    image: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.14.32_PM_4950de6d.jpeg',
    imageAlt: "Al Fajr Scents Women's Gift Box Trio Bundle — Blu Mare, Sabaya Rose in gilded box, and Rose Whisper",
    imagePosition: 'object-[50%_76%]',
    badgeText: 'Gift Set',
    isHotSelling: true,
  },
  {
    id: 'bundle-womens-collector-trio',
    slug: 'womens-collector-trio',
    title: "Women's Collector Trio",
    collection: 'women',
    collectionLabel: "Women's Collection",
    tagline: 'Full feminine wardrobe of Blu Mare, Rose Whisper, and Sabaya Rose 50ml Eau de Parfum.',
    scentSlugs: ['blu-mare', 'rose-whisper', 'sabaya-rose'],
    scentNames: ['Blu Mare', 'Rose Whisper', 'Sabaya Rose'],
    fallbackPricePkr: 7500,
    fallbackCompareAtPkr: 15000,
    image: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.14.33_PM_ea699ec4.jpeg',
    imageAlt: "Al Fajr Scents Women's Collector Trio Bundle — Blu Mare, Rose Whisper, and Sabaya Rose 50ml bottles",
    imagePosition: 'object-[50%_78%]',
    badgeText: 'Hot Selling',
    isHotSelling: true,
  },
  {
    id: 'bundle-unisex-reserve-trio',
    slug: 'unisex-reserve-trio',
    title: 'Unisex Reserve Trio',
    collection: 'unisex',
    collectionLabel: 'Shared Reserve',
    tagline: 'Emerald mineral coast, nocturnal spiced amber, and clean radiant musk for everyday signature wear.',
    scentSlugs: ['silver-coast', 'qamrah', 'pure-aura'],
    scentNames: ['Silver Coast', 'Qamrah', 'Pure Aura'],
    fallbackPricePkr: 7800,
    fallbackCompareAtPkr: 15600,
    image: '/assets/aistudio/Create_luxury_perfume_social_poster_918b246b_2K_387ccad5.jpg',
    imageAlt: 'Al Fajr Scents Unisex Reserve Trio Bundle — Silver Coast, Qamrah, and Pure Aura 50ml bottles',
    imagePosition: 'object-center',
    badgeText: 'Hot Selling',
    isHotSelling: true,
  },
];

export interface ResolvedBundleMetrics {
  bundleProducts: Product[];
  productIds: number[];
  pricePkr: number;
  compareAtPkr: number;
  discountPct: number;
  allInStock: boolean;
  isLoaded: boolean;
}

export function resolveBundleMetrics(
  bundle: PerfumeBundle,
  catalog: Product[]
): ResolvedBundleMetrics {
  const matched = bundle.scentSlugs
    .map((slug) => catalog.find((p) => p.slug === slug))
    .filter((p): p is Product => Boolean(p));

  const isLoaded = matched.length === bundle.scentSlugs.length;
  const pricePkr = isLoaded
    ? matched.reduce((sum, p) => sum + p.price_pkr, 0)
    : bundle.fallbackPricePkr;

  const compareAtPkr = isLoaded
    ? matched.reduce((sum, p) => sum + (p.compare_at_price_pkr ?? p.price_pkr * 2), 0)
    : bundle.fallbackCompareAtPkr;

  const discountPct =
    compareAtPkr > pricePkr
      ? Math.round(((compareAtPkr - pricePkr) / compareAtPkr) * 100)
      : 0;

  const allInStock = isLoaded ? matched.every((p) => p.stock_quantity > 0) : true;

  return {
    bundleProducts: matched,
    productIds: matched.map((p) => p.id),
    pricePkr,
    compareAtPkr,
    discountPct,
    allInStock,
    isLoaded,
  };
}
