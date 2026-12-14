import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ShoppingBag,
  Check,
  Package,
  Truck,
  Headphones,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { BundleCard } from '../components/BundleCard';
import { BrandMonogram } from '../components/BrandMark';
import { SEOHead } from '../components/SEOHead';
import { PERFUME_BUNDLES } from '../data/bundles';
import type { JournalArticle, Product } from '../types';

const HERO_SLIDES = [
  { id: 'wear-the-desire', label: 'Shadow Campaign', isLight: false },
  { id: 'signature-house', label: 'Signature Collection', isLight: false },
  { id: 'men-collection', label: "Men's Collection", isLight: false },
  { id: 'women-collection', label: "Women's Collection", isLight: false },
  { id: 'unisex-collection', label: 'Unisex Reserve', isLight: true },
  { id: 'silver-coast-mystery', label: 'Silver Coast', isLight: false },
] as const;

const GENDER_COLLECTIONS = [
  {
    key: 'men',
    eyebrow: 'For Him',
    title: 'Men',
    subtitle: 'Pure Sport · Gentlemen · Oud X · Midnight Aura · Golden Drop',
    description: 'Smoked cedarwood, crisp citrus sport energy, and tailored dark leather.',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.14.32_PM__1__8f0d9cbb.jpeg',
    alt: 'Al Fajr Scents Men Collection featuring Pure Sport, Shadow, and Gentlemen 50ml bottles',
    to: '/shop?gender=men',
  },
  {
    key: 'women',
    eyebrow: 'For Her',
    title: 'Women',
    subtitle: 'Rose Whisper · Blu Mare · Sabaya Rose',
    description: 'Luminous Damascus rose, cool sapphire petals, and sunlit coastal citrus.',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.14.33_PM_ea699ec4.jpeg',
    alt: 'Al Fajr Scents Women Collection featuring Blu Mare, Rose Whisper, and Sabaya Rose 50ml bottles',
    to: '/shop?gender=women',
  },
  {
    key: 'unisex',
    eyebrow: 'Shared Reserve',
    title: 'Unisex',
    subtitle: 'Qamrah · Shadow X · Pure Aura · Blu Sea · Silver Coast · Red Signature',
    description: 'Emerald aromatic greens, golden amber warmth, and spiced resinous depth.',
    image: '/assets/aistudio/Edit_perfume_images_background_a__a725130c_2K_647de7df.jpg',
    alt: 'Al Fajr Scents Unisex Reserve featuring Qamrah, Silver Coast in box, and Pure Aura 50ml bottles',
    to: '/shop?gender=unisex',
  },
];

const MARQUEE_ITEMS = [
  'Flat 50% Off Storewide · Starting at Rs. 2,500',
  "Pakistan's Fine Fragrance House",
  '50ml Concentrated Eau de Parfum',
  'Long-Lasting Trail · 8–12+ Hours',
  'Signature Gilded Calligraphy Presentation',
  'Free Nationwide Delivery Above Rs. 12,000',
  'Cash on Delivery & Bank Transfer',
];

const COLLECTION_MATCHES = [
  {
    title: 'Oceanic & Fresh',
    subtitle: 'Crisp marine clarity, sea salt & sunlit citrus.',
    categorySlug: 'oceanic-fresh',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.11.53_PM_37d4016f.jpeg',
    alt: 'Blu Mare 50ml Eau de Parfum bottle and matte-black gilded presentation box',
  },
  {
    title: 'Woody & Smoky',
    subtitle: 'Smoked agarwood, charred cedar & dark resin.',
    categorySlug: 'woody-smoky',
    image: '/assets/aistudio/Edit_perfume_bottle_image_style_68400488_2K_a813d827.jpg',
    alt: 'Shadow X 50ml Eau de Parfum bottle and matte-black gilded presentation box',
  },
  {
    title: 'Amber & Spiced',
    subtitle: 'Golden amber glow, cardamom & warm sandalwood.',
    categorySlug: 'amber-spiced',
    image: '/assets/aistudio/Edit_perfume_product_image_backg__77e0a37b_2K_c5f10233.jpg',
    alt: 'Silver Coast 50ml Eau de Parfum bottle and matte-black gilded presentation box',
  },
  {
    title: 'Floral & Velvet',
    subtitle: 'Midnight Damascus rose, saffron & soft cashmere.',
    categorySlug: 'floral-velvet',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.11.53_PM__1__ca2d3a31.jpeg',
    alt: 'Rose Whisper 50ml Eau de Parfum bottle and matte-black gilded presentation box',
  },
];

const SLIDE_DURATION_MS = 5000;

export function HomePage() {
  const { categories, featuredProducts, bestSellers, recentReviews } = useStore();
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [activeGender, setActiveGender] = useState<'all' | 'men' | 'women' | 'unisex'>('all');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeBundleCollection, setActiveBundleCollection] = useState<'all' | 'men' | 'women' | 'unisex'>('all');
  const [articles, setArticles] = useState<JournalArticle[]>([]);
  const featuredTrackRef = useRef<HTMLDivElement>(null);
  const matchTrackRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    fetch('/api/products?sort=featured')
      .then((r) => (r.ok ? r.json() : { products: [] }))
      .then((d) => setAllProducts(d.products || []))
      .catch(() => {});

    fetch('/api/journal')
      .then((r) => (r.ok ? r.json() : { articles: [] }))
      .then((d) => setArticles((d.articles || []).slice(0, 3)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (prefersReduced || paused) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [prefersReduced, paused, slideIdx]);

  const activeSlide = HERO_SLIDES[slideIdx];
  const isLightSlide = activeSlide.isLight;

  const catalogSource = allProducts.length > 0 ? allProducts : featuredProducts;
  const filteredCollection = catalogSource.filter((p) => {
    const matchesGender = activeGender === 'all' || (p.gender || 'unisex') === activeGender;
    const matchesCategory = activeCategory === 'all' || p.category_slug === activeCategory;
    return matchesGender && matchesCategory;
  });

  const filteredBundles = PERFUME_BUNDLES.filter(
    (b) => activeBundleCollection === 'all' || b.collection === activeBundleCollection
  );

  const collectorReserve =
    bestSellers.length > 0
      ? bestSellers
      : catalogSource.filter((p) =>
          ['shadow-x', 'gentlemen', 'rose-whisper', 'silver-coast', 'qamrah', 'oud-x', 'pure-aura', 'blu-mare'].includes(
            p.slug
          )
        );

  const scrollTrack = (ref: React.RefObject<HTMLDivElement | null>, dir: 'left' | 'right') => {
    if (!ref.current) return;
    const step = Math.max(300, Math.round(ref.current.clientWidth * 0.75));
    ref.current.scrollBy({ left: dir === 'left' ? -step : step, behavior: 'smooth' });
  };

  const handleGenderTab = (g: 'all' | 'men' | 'women' | 'unisex') => {
    setActiveGender(g);
    if (featuredTrackRef.current) {
      featuredTrackRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  };

  const handleCategoryTab = (slug: string) => {
    setActiveCategory(slug);
    if (featuredTrackRef.current) {
      featuredTrackRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-white text-[#10100E]">
      <SEOHead
        title="Al Fajr Scents — Luxury Perfumes & 50ml Eau de Parfum in Pakistan"
        description="Shop luxury perfumes in Pakistan at Al Fajr Scents. Long lasting 50ml Eau de Parfum for men, women & unisex including Blu Mare, Silver Coast, Shadow X, Oud X & Qamrah with Cash on Delivery."
        keywords="Al Fajr Scents, luxury perfumes in Pakistan, long lasting Eau de Parfum Pakistan, best men's perfume in Pakistan, best women's perfume in Pakistan, oud perfume Pakistan, unisex fragrances Pakistan, buy perfumes online Pakistan cash on delivery, 50ml Eau de Parfum Pakistan"
        canonicalPath="/"
        ogImage="/assets/aistudio/Edit_perfume_images_background_a__a725130c_2K_647de7df.jpg"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'Al Fajr Scents',
            url: 'https://alfajrscents.pk',
            logo: 'https://alfajrscents.pk/assets/aistudio/Edit_perfume_images_background_a__a725130c_2K_647de7df.jpg',
            email: 'helloalfajrscents@gmail.com',
            address: {
              '@type': 'PostalAddress',
              addressLocality: 'Malir, Karachi',
              addressCountry: 'PK',
            },
            description:
              "Luxury 50ml Eau de Parfum house in Pakistan crafting long lasting men's, women's, oud, and unisex fragrances.",
          },
          {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'Al Fajr Scents',
            url: 'https://alfajrscents.pk',
            potentialAction: {
              '@type': 'SearchAction',
              target: 'https://alfajrscents.pk/search?q={search_term_string}',
              'query-input': 'required name=search_term_string',
            },
          },
        ]}
      />

      {/* 01 — FULL-WIDTH CAMPAIGN HERO CAROUSEL */}
      <section
        aria-label="Featured Fragrance Campaigns"
        aria-roledescription="carousel"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        className="relative w-full overflow-hidden bg-[#180709]"
      >
        <div className="relative h-[530px] w-full sm:h-[540px] lg:h-[600px]">
          <div
            className="flex h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translate3d(-${slideIdx * 100}%, 0, 0)` }}
          >
            {/* SLIDE 1: FEATURED CAMPAIGN — WEAR THE DESIRE (SHADOW EDP) */}
            <div className="relative h-full w-full shrink-0 overflow-hidden bg-[radial-gradient(ellipse_at_60%_35%,#6E1119_0%,#2C070B_56%,#0D0909_100%)] text-white">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/30 to-transparent"
              />
              <div className="relative z-10 mx-auto grid h-full max-w-7xl content-center items-center gap-4 sm:gap-8 px-11 py-5 sm:grid-cols-12 sm:px-16 sm:py-8 lg:px-20">
                {/* Mobile Poster Visual */}
                <Link
                  to="/products/shadow-x"
                  className="mx-auto aspect-square w-full max-w-[235px] overflow-hidden rounded-xl border border-[#C6A46A]/60 bg-[#10100E] shadow-2xl sm:hidden"
                >
                  <img
                    src="/assets/aistudio/Woman_holding_perfume_bottle_ad0392be_2K_5f4aeb49.jpg"
                    alt="Al Fajr Scents Shadow 50ml Eau de Parfum campaign — Make every moment iconic"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center"
                  />
                </Link>

                {/* Campaign Copy & CTAs */}
                <div className="sm:col-span-6 lg:col-span-5 max-w-lg text-center sm:text-left">
                  <div className="inline-flex items-center gap-2 text-[#C6A46A]">
                    <BrandMonogram className="h-5 w-5 sm:h-6 sm:w-6 text-[#C6A46A]" />
                    <span className="font-display text-xs tracking-[0.22em] uppercase text-[#F3DFB8] sm:text-sm">
                      Al Fajr Scents
                    </span>
                  </div>
                  <h1 className="mt-2 sm:mt-4 font-display text-[30px] font-bold uppercase leading-[0.95] tracking-[0.02em] text-white sm:text-5xl lg:text-[54px]">
                    Make Every
                    <br />
                    <span className="text-[#F3DFB8]">Moment Iconic</span>
                  </h1>
                  <p className="mt-2 sm:mt-4 max-w-md mx-auto sm:mx-0 text-xs leading-relaxed text-[#F3E9DE]/90 sm:text-sm line-clamp-2 sm:line-clamp-none">
                    Wear the Desire with Shadow 50ml Eau de Parfum — smoked amberwood &amp; bold charisma at 50% off (Rs. 2,800).
                  </p>
                  <div className="mt-4 sm:mt-6 flex flex-wrap items-center justify-center sm:justify-start gap-2.5 sm:gap-3">
                    <Link
                      to="/products/shadow-x"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-white px-5 sm:px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#10100E] shadow-lg transition-colors hover:bg-[#C6A46A] whitespace-nowrap"
                    >
                      Shop Shadow
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <a
                      href="#perfume-bundles"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#F3DFB8]/50 bg-black/35 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F3DFB8] transition-colors hover:bg-[#F3DFB8] hover:text-[#10100E] whitespace-nowrap"
                    >
                      Shop Bundles
                    </a>
                  </div>
                </div>

                {/* Desktop & Tablet Square Poster Frame (0% crop) */}
                <div className="hidden sm:flex sm:col-span-6 lg:col-span-7 justify-end">
                  <Link
                    to="/products/shadow-x"
                    className="group relative aspect-square w-full max-w-[430px] lg:max-w-[480px] overflow-hidden rounded-2xl border border-[#C6A46A]/55 bg-[#10100E] shadow-2xl"
                  >
                    <img
                      src="/assets/aistudio/Woman_holding_perfume_bottle_ad0392be_2K_5f4aeb49.jpg"
                      alt="Al Fajr Scents Shadow 50ml Eau de Parfum campaign — Make every moment iconic. Wear the Desire."
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </Link>
                </div>
              </div>
            </div>

            {/* SLIDE 2: SIGNATURE COLLECTION SPOTLIGHT SHOWCASE */}
            <div className="relative h-full w-full shrink-0 overflow-hidden bg-[radial-gradient(ellipse_at_52%_22%,#6E1119_0%,#2C070B_52%,#0D0909_100%)] text-white">
              {/* Soft podium stage glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/75 via-black/35 to-transparent"
              />
              <div className="relative z-10 mx-auto grid h-full max-w-7xl content-center items-center gap-4 sm:gap-6 px-11 py-6 sm:px-16 sm:py-8 lg:grid-cols-12 lg:px-20">
                {/* Mobile Trio Bottle Preview */}
                <div className="mx-auto grid w-full max-w-[270px] grid-cols-3 items-end gap-2 sm:hidden">
                  <Link
                    to="/products/blu-mare"
                    className="relative aspect-[3/4] overflow-hidden rounded-t-lg border border-[#C6A46A]/40 bg-[#10100E] shadow-lg"
                  >
                    <img
                      src="/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.11.53_PM__2__9153f7f1.jpeg"
                      alt="Blu Mare 50ml Eau de Parfum"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-center"
                    />
                  </Link>
                  <Link
                    to="/products/silver-coast"
                    className="relative -translate-y-2 aspect-[3/4] overflow-hidden rounded-t-lg border border-[#C6A46A]/65 bg-[#10100E] shadow-xl"
                  >
                    <img
                      src="/assets/aistudio/Edit_perfume_product_image_backg__77e0a37b_2K_c5f10233.jpg"
                      alt="Silver Coast 50ml Eau de Parfum"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-center"
                    />
                  </Link>
                  <Link
                    to="/products/oud-x"
                    className="relative aspect-[3/4] overflow-hidden rounded-t-lg border border-[#C6A46A]/40 bg-[#10100E] shadow-lg"
                  >
                    <img
                      src="/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.23_PM__4__5905c976.jpeg"
                      alt="Oud X 50ml Eau de Parfum"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-[50%_75%]"
                    />
                  </Link>
                </div>

                {/* Left Headline Block */}
                <div className="lg:col-span-4 text-center lg:text-left">
                  <div className="inline-flex items-center gap-2 text-[#C6A46A]">
                    <BrandMonogram className="h-5 w-5 sm:h-6 sm:w-6 text-[#C6A46A]" />
                    <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em]">
                      Al Fajr Scents
                    </span>
                  </div>
                  <h2 className="mt-2 sm:mt-3 font-display text-[34px] font-bold uppercase leading-[0.98] tracking-[0.04em] text-white sm:text-5xl lg:text-6xl">
                    Signature
                    <br />
                    <span className="text-[#F3DFB8]">Collection</span>
                  </h2>
                  <p className="mt-2.5 sm:mt-3 max-w-sm mx-auto lg:mx-0 text-xs leading-relaxed text-white/80 sm:text-sm">
                    Fine 50ml Eau de Parfum crafted in small batches for enduring trail and understated luxury.
                  </p>
                  <div className="mt-4 sm:mt-5 flex justify-center lg:justify-start">
                    <Link
                      to="/shop"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-white px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#10100E] shadow-lg transition-colors hover:bg-[#C6A46A]"
                    >
                      Shop Collection
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Desktop/Tablet Bottle Trio Display */}
                <div className="hidden sm:grid lg:col-span-5 grid-cols-3 items-end gap-3.5 pt-4">
                  <Link
                    to="/products/blu-mare"
                    className="group relative aspect-[3/4] overflow-hidden rounded-t-xl border border-[#C6A46A]/35 bg-[#10100E] shadow-2xl transition-transform duration-300 hover:-translate-y-1.5"
                  >
                    <img
                      src="/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.11.53_PM__2__9153f7f1.jpeg"
                      alt="Blu Mare 50ml Eau de Parfum studio bottle"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-center"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-2.5 py-2 text-[11px] font-medium tracking-wider text-white">
                      Blu Mare
                    </span>
                  </Link>

                  <Link
                    to="/products/silver-coast"
                    className="group relative -translate-y-4 aspect-[3/4] overflow-hidden rounded-t-xl border border-[#C6A46A]/55 bg-[#10100E] shadow-2xl transition-transform duration-300 hover:-translate-y-6"
                  >
                    <img
                      src="/assets/aistudio/Edit_perfume_product_image_backg__77e0a37b_2K_c5f10233.jpg"
                      alt="Silver Coast 50ml Eau de Parfum studio bottle and box"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-center"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-2.5 py-2 text-[11px] font-medium tracking-wider text-[#F3DFB8]">
                      Silver Coast
                    </span>
                  </Link>

                  <Link
                    to="/products/oud-x"
                    className="group relative aspect-[3/4] overflow-hidden rounded-t-xl border border-[#C6A46A]/35 bg-[#10100E] shadow-2xl transition-transform duration-300 hover:-translate-y-1.5"
                  >
                    <img
                      src="/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.23_PM__4__5905c976.jpeg"
                      alt="Oud X 50ml Eau de Parfum studio bottle"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-[50%_75%]"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-2.5 py-2 text-[11px] font-medium tracking-wider text-white">
                      Oud X
                    </span>
                  </Link>
                </div>

                {/* Right Callout Block */}
                <div className="hidden lg:flex lg:col-span-3 flex-col items-end text-right">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C6A46A]">
                    Direct From The House
                  </p>
                  <p className="mt-2 font-display text-5xl font-bold leading-none text-white">
                    50ML
                  </p>
                  <p className="mt-1 text-sm font-semibold uppercase tracking-[0.16em] text-white/90">
                    Eau de Parfum
                  </p>
                  <p className="mt-3 text-xs text-white/75">
                    Complimentary nationwide shipping on orders above Rs. 12,000
                  </p>
                </div>
              </div>
            </div>

            {/* SLIDE 2: MEN'S COLLECTION — PURE SPORT · SHADOW · GENTLEMEN */}
            <div className="relative h-full w-full shrink-0 overflow-hidden bg-[radial-gradient(ellipse_at_75%_40%,#2A261E_0%,#141311_65%,#0B0B09_100%)] text-[#FAF8F5]">
              <div className="relative z-10 mx-auto grid h-full max-w-7xl content-center items-center gap-4 sm:gap-8 px-11 py-6 sm:grid-cols-12 sm:px-16 sm:py-8 lg:px-20">
                <Link
                  to="/shop?gender=men"
                  className="mx-auto aspect-[16/10] w-full max-w-[270px] overflow-hidden rounded-xl border border-[#C6A46A]/45 bg-[#10100E] shadow-xl sm:hidden"
                >
                  <img
                    src="/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.14.32_PM__2__a13f82bb.jpeg"
                    alt="Al Fajr Scents Men's Collection 50ml Eau de Parfum"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-[50%_82%]"
                  />
                </Link>

                <div className="sm:col-span-5 max-w-lg text-center sm:text-left">
                  <div className="inline-flex items-center gap-2 text-[#C6A46A]">
                    <BrandMonogram className="h-5 w-5 sm:h-6 sm:w-6 text-[#C6A46A]" />
                    <span className="font-display text-xs tracking-[0.22em] uppercase text-[#F3DFB8] sm:text-sm">
                      For Him
                    </span>
                  </div>
                  <h2 className="mt-2 sm:mt-4 font-display text-[32px] font-bold uppercase leading-[0.95] tracking-[0.02em] text-white sm:text-5xl lg:text-6xl">
                    Men&apos;s
                    <br />
                    <span className="text-[#F3DFB8]">Collection</span>
                  </h2>
                  <p className="mt-2.5 sm:mt-4 max-w-md mx-auto sm:mx-0 text-xs leading-relaxed text-[#F3E9DE]/90 sm:text-sm line-clamp-2 sm:line-clamp-none">
                    Pure Sport, Shadow X, and Gentlemen — crisp aromatics, smoked agarwood, and tailored leather in 50ml Eau de Parfum.
                  </p>
                  <div className="mt-4 sm:mt-6">
                    <Link
                      to="/shop?gender=men"
                      className="inline-flex min-h-[44px] items-center gap-2.5 rounded-md bg-white px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#10100E] shadow-lg transition-colors hover:bg-[#C6A46A]"
                    >
                      Shop Men
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                <div className="hidden sm:flex sm:col-span-7 justify-end">
                  <Link
                    to="/shop?gender=men"
                    className="group relative aspect-[4/3] w-full max-w-[520px] overflow-hidden rounded-2xl border border-[#C6A46A]/45 bg-[#10100E] shadow-2xl"
                  >
                    <img
                      src="/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.14.32_PM__2__a13f82bb.jpeg"
                      alt="Al Fajr Scents Men's Collection featuring Shadow, Gentlemen in gilded box, and Pure Sport"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-[50%_82%] transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </Link>
                </div>
              </div>
            </div>

            {/* SLIDE 3: WOMEN'S COLLECTION — BLU MARE · ROSE WHISPER · SABAYA ROSE */}
            <div className="relative h-full w-full shrink-0 overflow-hidden bg-[radial-gradient(ellipse_at_75%_40%,#142D58_0%,#091630_62%,#040B1A_100%)] text-[#FAF8F5]">
              <div className="relative z-10 mx-auto grid h-full max-w-7xl content-center items-center gap-4 sm:gap-8 px-11 py-6 sm:grid-cols-12 sm:px-16 sm:py-8 lg:px-20">
                <Link
                  to="/shop?gender=women"
                  className="mx-auto aspect-[16/10] w-full max-w-[270px] overflow-hidden rounded-xl border border-[#C6A46A]/45 bg-[#091630] shadow-xl sm:hidden"
                >
                  <img
                    src="/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.14.32_PM_4950de6d.jpeg"
                    alt="Al Fajr Scents Women's Collection 50ml Eau de Parfum"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-[50%_76%]"
                  />
                </Link>

                <div className="sm:col-span-5 max-w-lg text-center sm:text-left">
                  <div className="inline-flex items-center gap-2 text-[#C6A46A]">
                    <BrandMonogram className="h-5 w-5 sm:h-6 sm:w-6 text-[#C6A46A]" />
                    <span className="font-display text-xs tracking-[0.22em] uppercase text-[#F3DFB8] sm:text-sm">
                      For Her
                    </span>
                  </div>
                  <h2 className="mt-2 sm:mt-4 font-display text-[32px] font-bold uppercase leading-[0.95] tracking-[0.02em] text-white sm:text-5xl lg:text-6xl">
                    Women&apos;s
                    <br />
                    <span className="text-[#F3DFB8]">Collection</span>
                  </h2>
                  <p className="mt-2.5 sm:mt-4 max-w-md mx-auto sm:mx-0 text-xs leading-relaxed text-[#F3E9DE]/90 sm:text-sm line-clamp-2 sm:line-clamp-none">
                    Blu Mare, Rose Whisper, and Sabaya Rose — sapphire coastal mist, Damascus rose petals, and delicate cashmere warmth.
                  </p>
                  <div className="mt-4 sm:mt-6">
                    <Link
                      to="/shop?gender=women"
                      className="inline-flex min-h-[44px] items-center gap-2.5 rounded-md bg-white px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#091630] shadow-lg transition-colors hover:bg-[#C6A46A]"
                    >
                      Shop Women
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                <div className="hidden sm:flex sm:col-span-7 justify-end">
                  <Link
                    to="/shop?gender=women"
                    className="group relative aspect-[4/3] w-full max-w-[520px] overflow-hidden rounded-2xl border border-[#C6A46A]/45 bg-[#091630] shadow-2xl"
                  >
                    <img
                      src="/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.14.32_PM_4950de6d.jpeg"
                      alt="Al Fajr Scents Women's Collection featuring Blu Mare, Sabaya Rose in gilded box, and Rose Whisper"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-[50%_76%] transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </Link>
                </div>
              </div>
            </div>

            {/* SLIDE 4: UNISEX RESERVE — SILVER COAST · QAMRAH · PURE AURA */}
            <div className="relative h-full w-full shrink-0 overflow-hidden bg-[#F6F5F0] text-[#141412]">
              <div className="relative z-10 mx-auto grid h-full max-w-7xl content-center items-center gap-4 sm:gap-8 px-11 py-6 sm:grid-cols-12 sm:px-16 sm:py-8 lg:px-20">
                <Link
                  to="/shop?gender=unisex"
                  className="mx-auto aspect-[16/10] w-full max-w-[270px] overflow-hidden rounded-xl border border-[#10100E]/15 bg-[#ECEAE2] shadow-lg sm:hidden"
                >
                  <img
                    src="/assets/aistudio/Edit_perfume_images_background_a__a725130c_2K_647de7df.jpg"
                    alt="Al Fajr Scents Unisex Reserve 50ml Eau de Parfum"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-[50%_68%]"
                  />
                </Link>

                <div className="sm:col-span-5 text-center sm:text-left">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6826]">
                    Shared Reserve
                  </p>
                  <h2 className="mt-2 font-display text-[32px] font-bold uppercase tracking-[0.04em] leading-[0.95] text-[#141412] sm:text-5xl lg:text-6xl">
                    Unisex
                    <br />
                    <span className="text-[#8A6826]">Reserve</span>
                  </h2>
                  <p className="mt-2.5 sm:mt-3 max-w-md mx-auto sm:mx-0 text-xs tracking-[0.03em] text-[#282824] sm:text-sm line-clamp-2 sm:line-clamp-none">
                    Qamrah, Silver Coast, and Pure Aura — emerald citrus mist and spiced golden amber balanced for both him and her.
                  </p>
                  <Link
                    to="/shop?gender=unisex"
                    className="mt-4 sm:mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#141412] px-7 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FAF8F5] transition-colors hover:bg-[#8A6826]"
                  >
                    Shop Unisex
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="hidden sm:flex sm:col-span-7 justify-end">
                  <Link
                    to="/shop?gender=unisex"
                    className="group relative aspect-[4/3] w-full max-w-[520px] overflow-hidden rounded-2xl border border-[#10100E]/12 bg-[#ECEAE2] shadow-xl"
                  >
                    <img
                      src="/assets/aistudio/Edit_perfume_images_background_a__a725130c_2K_647de7df.jpg"
                      alt="Al Fajr Scents Unisex Reserve featuring Qamrah, Silver Coast, and Pure Aura with black gilded box"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-[50%_68%] transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </Link>
                </div>
              </div>
            </div>

            {/* SLIDE 5: SILVER COAST — UNVEIL YOUR MYSTERY */}
            <div className="relative h-full w-full shrink-0 overflow-hidden bg-[radial-gradient(ellipse_at_70%_40%,#1B1A17_0%,#0B0B09_65%,#050505_100%)] text-white">
              <div className="relative z-10 mx-auto grid h-full max-w-7xl content-center items-center gap-4 sm:gap-8 px-11 py-6 sm:grid-cols-12 sm:px-16 sm:py-8 lg:px-20">
                <Link
                  to="/products/silver-coast"
                  className="mx-auto aspect-square w-full max-w-[235px] overflow-hidden rounded-xl border border-[#C6A46A]/45 bg-[#090908] shadow-2xl sm:hidden"
                >
                  <img
                    src="/assets/aistudio/Create_perfume_advertisement_poster_c17e8ed8_2K_4af4fabc.jpg"
                    alt="Al Fajr Scents Silver Coast 50ml Eau de Parfum — Unveil your Mystery"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="sm:col-span-5 max-w-lg text-center sm:text-left">
                  <div className="inline-flex items-center gap-2 text-[#C6A46A]">
                    <BrandMonogram className="h-5 w-5 sm:h-6 sm:w-6 text-[#C6A46A]" />
                    <span className="font-display text-xs tracking-[0.22em] uppercase text-[#F3DFB8] sm:text-sm">
                      Unisex Signature
                    </span>
                  </div>
                  <h2 className="mt-2 sm:mt-4 font-display text-[32px] font-bold uppercase leading-[0.95] tracking-[0.02em] text-white sm:text-5xl lg:text-6xl">
                    Silver
                    <br />
                    <span className="text-[#F3DFB8]">Coast</span>
                  </h2>
                  <p className="mt-2.5 sm:mt-4 max-w-md mx-auto sm:mx-0 text-xs leading-relaxed text-[#F3E9DE]/90 sm:text-sm line-clamp-2 sm:line-clamp-none">
                    Emerald coastal mineral mist fading into molten sunset amber — crowned with a mirrored gold dome.
                  </p>
                  <div className="mt-4 sm:mt-6">
                    <Link
                      to="/products/silver-coast"
                      className="inline-flex min-h-[44px] items-center gap-2.5 rounded-md bg-white px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#10100E] shadow-lg transition-colors hover:bg-[#C6A46A]"
                    >
                      Discover Silver Coast
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                <div className="hidden sm:flex sm:col-span-7 justify-end">
                  <Link
                    to="/products/silver-coast"
                    className="group relative aspect-square w-full max-w-[440px] lg:max-w-[470px] overflow-hidden rounded-2xl border border-[#C6A46A]/45 bg-[#090908] shadow-2xl"
                  >
                    <img
                      src="/assets/aistudio/Create_perfume_advertisement_poster_c17e8ed8_2K_4af4fabc.jpg"
                      alt="Al Fajr Scents Silver Coast 50ml Eau de Parfum spotlight campaign — Unveil Your Mystery"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Video-Style Circular White Prev / Next Buttons */}
          <button
            type="button"
            onClick={() => setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
            aria-label="Previous campaign slide"
            className="absolute left-2 top-1/2 z-20 flex h-9 w-9 sm:h-10 sm:w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#10100E] shadow-lg transition-transform hover:scale-105 cursor-pointer sm:left-5"
          >
            <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
          <button
            type="button"
            onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
            aria-label="Next campaign slide"
            className="absolute right-2 top-1/2 z-20 flex h-9 w-9 sm:h-10 sm:w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#10100E] shadow-lg transition-transform hover:scale-105 cursor-pointer sm:right-5"
          >
            <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>

          {/* Clean Slide Dots */}
          <div
            role="tablist"
            aria-label="Select campaign slide"
            className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2"
          >
            {HERO_SLIDES.map((slide, idx) => {
              const active = idx === slideIdx;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Show ${slide.label}`}
                  onClick={() => setSlideIdx(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    active
                      ? isLightSlide
                        ? 'w-7 bg-[#10100E]'
                        : 'w-7 bg-white'
                      : isLightSlide
                        ? 'w-2 bg-[#10100E]/30 hover:bg-[#10100E]/60'
                        : 'w-2 bg-white/45 hover:bg-white/80'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* 02 — CONTINUOUS BLACK MARQUEE BAR */}
      <div className="flex h-[35px] w-full items-center overflow-hidden bg-[#0B0B0B] text-white border-y border-white/10">
        <div className="animate-af-marquee items-center">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-10 pr-10 shrink-0" aria-hidden={dup === 1}>
              {MARQUEE_ITEMS.map((item) => (
                <div key={`${dup}-${item}`} className="flex items-center gap-3 whitespace-nowrap text-xs font-medium tracking-[0.08em] uppercase text-white/90 sm:text-[13px]">
                  <span className="text-[#C6A46A]" aria-hidden="true">✦</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* 03 — FEATURED COLLECTION (CATEGORY TABS + HORIZONTAL PRODUCT CAROUSEL) */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="text-center">
          <h2 className="font-display text-3xl font-semibold text-[#10100E] sm:text-4xl">
            Featured Collection
          </h2>

          {/* Interactive Collection & Olfactory Filter Tabs */}
          <div className="mt-5 sm:mt-6 flex flex-col items-center gap-2.5 sm:gap-3">
            <div className="no-scrollbar flex w-full flex-nowrap items-center justify-start gap-2 overflow-x-auto pb-1 sm:w-auto sm:flex-wrap sm:justify-center sm:overflow-visible sm:pb-0">
              {[
                { id: 'all', label: 'All Creations' },
                { id: 'men', label: 'Men' },
                { id: 'women', label: 'Women' },
                { id: 'unisex', label: 'Unisex' },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => handleGenderTab(g.id as 'all' | 'men' | 'women' | 'unisex')}
                  className={`min-h-[40px] sm:min-h-0 rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    activeGender === g.id
                      ? 'bg-[#8A6826] text-white'
                      : 'border border-[#10100E]/15 bg-white text-[#302018] hover:border-[#10100E]'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            <div className="no-scrollbar flex w-full flex-nowrap items-center justify-start gap-2 overflow-x-auto pb-1 sm:w-auto sm:flex-wrap sm:justify-center sm:overflow-visible sm:pb-0">
              <button
                type="button"
                onClick={() => handleCategoryTab('all')}
                className={`min-h-[38px] sm:min-h-0 rounded-lg px-3.5 py-1.5 text-xs font-medium tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeCategory === 'all'
                    ? 'bg-[#0B0B0B] text-white'
                    : 'border border-[#10100E]/12 bg-[#FAF8F5] text-[#302018] hover:border-[#10100E]'
                }`}
              >
                All Notes
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryTab(cat.slug)}
                  className={`min-h-[38px] sm:min-h-0 rounded-lg px-3.5 py-1.5 text-xs font-medium tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    activeCategory === cat.slug
                      ? 'bg-[#0B0B0B] text-white'
                      : 'border border-[#10100E]/12 bg-[#FAF8F5] text-[#302018] hover:border-[#10100E]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Horizontal Carousel Wrapper with Circular Side Arrows */}
        <div className="relative mt-7 sm:mt-10">
          {filteredCollection.length === 0 ? (
            <div className="rounded-xl border border-[#10100E]/10 bg-[#FAF8F5] py-10 text-center">
              <p className="font-display text-2xl text-[#10100E]">No matching editions in this combination</p>
              <button
                type="button"
                onClick={() => {
                  setActiveGender('all');
                  setActiveCategory('all');
                }}
                className="mt-4 rounded-md bg-[#10100E] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#8A6826] cursor-pointer"
              >
                Show All Creations
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => scrollTrack(featuredTrackRef, 'left')}
                aria-label="Scroll featured collection left"
                className="hidden sm:flex absolute -left-3 top-1/2 z-10 h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#10100E]/10 bg-white text-[#10100E] shadow-md transition-transform hover:scale-105 cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <div
                ref={featuredTrackRef}
                className="no-scrollbar flex gap-3 sm:gap-5 overflow-x-auto scroll-smooth pb-2 snap-x snap-mandatory"
              >
                {filteredCollection.map((product) => (
                  <div
                    key={product.id}
                    className="w-[46vw] min-w-[162px] max-w-[215px] shrink-0 snap-start sm:w-[238px] sm:max-w-none lg:w-[235px]"
                  >
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => scrollTrack(featuredTrackRef, 'right')}
                aria-label="Scroll featured collection right"
                className="hidden sm:flex absolute -right-3 top-1/2 z-10 h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#10100E]/10 bg-white text-[#10100E] shadow-md transition-transform hover:scale-105 cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
      </section>

      {/* 04 — FULL-WIDTH LIFESTYLE SOCIAL PROOF BANNER */}
      <section className="relative overflow-hidden bg-[#10100E] text-white">
        <div className="relative mx-auto flex min-h-[360px] max-w-7xl items-center px-4 py-16 sm:min-h-[420px] sm:px-6 lg:px-8">
          <img
            src="/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.24_PM_5c5298d7.jpeg"
            alt="Al Fajr Scents Midnight Aura 50ml Eau de Parfum and matte-black calligraphy presentation box"
            loading="lazy"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-[50%_72%] sm:object-[75%_72%] opacity-80"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0B0B0B] via-[#0B0B0B]/85 to-[#0B0B0B]/20"
          />

          <div className="relative z-10 max-w-xl">
            <h2 className="font-display text-3xl font-semibold leading-tight text-white sm:text-5xl">
              Crafted for Quiet Confidence Across Pakistan
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/85 sm:text-base">
              Join discerning collectors across Karachi, Lahore, Islamabad, and nationwide who choose Al Fajr Scents for fine 50ml Eau de Parfum extracts, authentic ingredients, and consistent quality.
            </p>
            <div className="mt-7">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2.5 rounded-md bg-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#10100E] shadow-md transition-colors hover:bg-[#C6A46A]"
              >
                Shop Now
                <ShoppingBag className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 04B — SHOP BY COLLECTION: MEN · WOMEN · UNISEX */}
      <section className="mx-auto max-w-7xl px-4 pt-14 pb-4 sm:px-6 sm:pt-20 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-semibold text-[#10100E] sm:text-4xl">
            Men · Women · Unisex
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#5C5750]">
            Select your signature edition — distinct 50ml Eau de Parfum bottles grouped for him, for her, and shared amber-fresh reserve.
          </p>
        </div>

        <div className="no-scrollbar mt-7 sm:mt-10 flex gap-4 overflow-x-auto scroll-smooth pb-2 snap-x snap-mandatory md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:pb-0">
          {GENDER_COLLECTIONS.map((col) => (
            <Link
              key={col.key}
              to={col.to}
              className="group relative aspect-[4/5] w-[78vw] max-w-[300px] shrink-0 snap-start overflow-hidden rounded-2xl bg-[#10100E] shadow-md md:w-auto md:max-w-none"
            >
              <img
                src={col.image}
                alt={col.alt}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/35"
              />
              <div className="absolute inset-x-0 top-0 p-5 sm:p-6 text-white">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F3DFB8]">
                  {col.eyebrow}
                </p>
                <h3 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-white">
                  {col.title}
                </h3>
              </div>
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-white">
                <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] text-[#F3DFB8] line-clamp-1">
                  {col.subtitle}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-white/85 line-clamp-2 sm:line-clamp-none">
                  {col.description}
                </p>
                <span className="mt-3 sm:mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-white">
                  Explore {col.title}
                  <ArrowRight className="h-3.5 w-3.5 text-[#C6A46A] transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 04C — SIGNATURE PERFUME BUNDLES (MEN · WOMEN · UNISEX TRIO SETS) */}
      <section
        id="perfume-bundles"
        className="border-y border-[#10100E]/8 bg-[#FAF8F5] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 border-b border-[#10100E]/10 pb-6 sm:flex-row sm:items-end">
            <div className="text-center sm:text-left">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6826]">
                Curated Trio Sets · 3 × 50ml EDP
              </p>
              <h2 className="mt-1.5 font-display text-3xl font-semibold text-[#10100E] sm:text-4xl">
                Signature Perfume Bundles
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[#5C5750]">
                Three iconic 50ml Eau de Parfum bottles paired by Men&apos;s, Women&apos;s, and Unisex collections — all at 50% off.
              </p>
            </div>

            <div className="no-scrollbar flex w-full flex-nowrap items-center justify-start gap-2 overflow-x-auto pb-1 sm:w-auto sm:flex-wrap sm:justify-end sm:overflow-visible sm:pb-0">
              {[
                { id: 'all', label: 'All Bundles' },
                { id: 'men', label: 'Men' },
                { id: 'women', label: 'Women' },
                { id: 'unisex', label: 'Unisex' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveBundleCollection(tab.id as 'all' | 'men' | 'women' | 'unisex')}
                  className={`min-h-[40px] sm:min-h-0 rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    activeBundleCollection === tab.id
                      ? 'bg-[#8A6826] text-white'
                      : 'border border-[#10100E]/15 bg-white text-[#302018] hover:border-[#10100E]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-7 sm:mt-9 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            {filteredBundles.map((bundle) => (
              <BundleCard key={bundle.id} bundle={bundle} catalog={catalogSource} />
            ))}
          </div>
        </div>
      </section>

      {/* 05 — FIND YOUR PERFECT MATCH (CATEGORY SHOWCASE CARDS) */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-semibold text-[#10100E] sm:text-4xl">
            Find Your Perfect Match
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#5C5750]">
            Explore our curated olfactory families — from crisp oceanic citrus and warm golden amber to deep nocturnal woods and Damascus rose.
          </p>
        </div>

        <div className="relative mt-10">
          <button
            type="button"
            onClick={() => scrollTrack(matchTrackRef, 'left')}
            aria-label="Scroll fragrance families left"
            className="hidden sm:flex absolute -left-3 top-1/2 z-10 h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#10100E]/10 bg-white text-[#10100E] shadow-md transition-transform hover:scale-105 cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div
            ref={matchTrackRef}
            className="no-scrollbar grid grid-flow-col auto-cols-[80%] gap-5 overflow-x-auto scroll-smooth pb-2 sm:auto-cols-[46%] lg:grid-flow-row lg:grid-cols-4 lg:overflow-visible"
          >
            {COLLECTION_MATCHES.map((item) => (
              <Link
                key={item.categorySlug}
                to={`/shop?category=${item.categorySlug}`}
                className="group relative aspect-[4/4.8] overflow-hidden rounded-2xl bg-[#10100E] shadow-sm"
              >
                <img
                  src={item.image}
                  alt={item.alt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/45"
                />

                <div className="absolute inset-x-0 top-0 p-5 text-white">
                  <h3 className="font-display text-2xl font-semibold leading-tight text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/85">
                    {item.subtitle}
                  </p>
                </div>

                <div className="absolute bottom-5 left-5 flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#10100E] transition-transform group-hover:translate-x-0.5">
                    <ChevronRight className="h-4 w-4" />
                  </span>
                  <span>Discover</span>
                </div>
              </Link>
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollTrack(matchTrackRef, 'right')}
            aria-label="Scroll fragrance families right"
            className="hidden sm:flex lg:hidden absolute -right-3 top-1/2 z-10 h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#10100E]/10 bg-white text-[#10100E] shadow-md transition-transform hover:scale-105 cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </section>

      {/* 06 — WHAT SETS AL FAJR SCENTS APART (2-COLUMN EDITORIAL SPLIT) */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="font-display text-3xl font-semibold text-[#10100E] sm:text-4xl">
              What Sets Al Fajr Scents Apart
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#4A453E] sm:text-base">
              Every Al Fajr Scents fragrance is crafted using concentrated, internationally sourced perfume oils balanced in small batches for Pakistan&apos;s warmth and evening occasions.
            </p>

            <ul className="mt-6 space-y-2.5 text-sm text-[#302018]">
              {[
                '14 Signature 50ml Eau de Parfum Creations',
                'Concentrated Oil Blending · 8–12+ Hours Longevity',
                'Signature Matte-Black Gilded Calligraphy Box',
                'Carefully Macerated for Smooth Dry-Down',
                'Crafted & Bottled with Pride in Pakistan',
                'Nationwide Cash on Delivery & Direct Order Tracking',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6826]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <Link
                to="/our-story"
                className="inline-flex items-center gap-2 rounded-md bg-[#0B0B0B] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#8A6826]"
              >
                Read More
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/4.2] overflow-hidden rounded-2xl bg-[#191816] shadow-lg">
              <img
                src="/assets/aistudio/Edit_perfume_product_image_backg__5450013e_2K_a8fa21c4.jpg"
                alt="Al Fajr Scents luxury matte-black calligraphy presentation box with Qamrah 50ml bottle"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 07 — 4-PILLAR HOUSE STANDARDS STRIP */}
      <section className="border-y border-[#10100E]/8 bg-[#FAF8F5] py-12 not-italic">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
          {[
            {
              icon: Package,
              title: 'Heirloom Presentation',
              desc: 'Every 50ml bottle arrives inside our gold-embossed black calligraphy presentation box.',
            },
            {
              icon: Truck,
              title: 'Fast & Free Shipping',
              desc: 'Complimentary nationwide courier delivery on all orders above Rs. 12,000.',
            },
            {
              icon: Headphones,
              title: 'Dedicated Client Care',
              desc: 'Personal fragrance consultation & responsive order assistance across Pakistan.',
            },
            {
              icon: ShieldCheck,
              title: 'Promising Quality',
              desc: 'High-concentration Eau de Parfum formulations crafted in small batches.',
            },
          ].map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#10100E]/15 bg-white text-[#8A6826]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#10100E]">{pillar.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C5750]">{pillar.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 08 — HOT SELLING PRODUCTS & BUNDLES */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 border-b border-[#10100E]/10 pb-6 sm:flex-row sm:items-end">
          <div className="text-center sm:text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6826]">
              Most Ordered Across Pakistan
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-semibold text-[#10100E] sm:text-4xl">
              Hot Selling Products &amp; Bundles
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/shop?gender=bundles"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6826] hover:text-[#10100E] whitespace-nowrap"
            >
              Shop Bundles
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#10100E] hover:text-[#8A6826] whitespace-nowrap"
            >
              View All Fragrances
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Hot Selling Perfume Trio Bundles */}
        <div className="mt-6 sm:mt-8">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#302018]">
              Hot Selling Trio Bundles · 3 × 50ml EDP
            </h3>
            <span className="text-xs font-medium text-[#8A6826]">50% Off Set Value</span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            {PERFUME_BUNDLES.map((bundle) => (
              <BundleCard key={`hot-${bundle.id}`} bundle={bundle} catalog={catalogSource} />
            ))}
          </div>
        </div>

        {/* Hot Selling Individual 50ml Perfumes */}
        {collectorReserve.length > 0 && (
          <div className="mt-10 sm:mt-12 border-t border-[#10100E]/10 pt-8">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#302018]">
                Most Ordered 50ml Bottles
              </h3>
              <span className="text-xs text-[#6B655E]">Starting Rs. 2,500</span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {collectorReserve.slice(0, 4).map((product) => (
                <ProductCard key={`res-${product.id}`} product={product} />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 09 — VERIFIED CUSTOMER REVIEWS & FRAGRANCE JOURNAL */}
      <section className="border-t border-[#10100E]/8 bg-[#FAF8F5] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Verified Reviews */}
          <div className="mb-20">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-3xl font-semibold text-[#10100E] sm:text-4xl">
                  Verified Customer Experiences
                </h2>
              </div>
              <Link
                to="/shop"
                className="text-xs font-semibold uppercase tracking-[0.14em] text-[#302018] underline underline-offset-4 hover:text-[#8A6826]"
              >
                Review a Fragrance
              </Link>
            </div>

            {recentReviews.length > 0 ? (
              <div className="mt-8 grid gap-6 md:grid-cols-3">
                {recentReviews.slice(0, 3).map((rev) => (
                  <blockquote
                    key={rev.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#10100E]/8 bg-white p-6 shadow-xs"
                  >
                    <div>
                      <div className="flex items-center gap-1 text-[#C6A46A]" aria-label={`${rev.rating} out of 5 stars`}>
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                      {rev.title && (
                        <p className="mt-3 font-display text-xl font-semibold text-[#10100E]">
                          {rev.title}
                        </p>
                      )}
                      <p className="mt-2 text-sm leading-relaxed text-[#4A453E]">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                    </div>
                    <footer className="mt-5 border-t border-[#10100E]/8 pt-3 text-xs text-[#6B655E]">
                      <span className="font-semibold text-[#10100E]">{rev.reviewer_name}</span>
                      {rev.reviewer_city && <span> · {rev.reviewer_city}</span>}
                      {rev.product_name && <span> · {rev.product_name}</span>}
                    </footer>
                  </blockquote>
                ))}
              </div>
            ) : (
              <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#10100E]/10 bg-white p-8 sm:flex-row sm:items-center">
                <div>
                  <p className="font-display text-2xl font-semibold text-[#10100E]">
                    Authentic Verified Customer Reviews
                  </p>
                  <p className="mt-1 text-sm text-[#5C5750]">
                    Every review on Al Fajr Scents is submitted directly on product pages by our clients across Pakistan.
                  </p>
                </div>
                <Link
                  to="/shop"
                  className="rounded-md bg-[#0B0B0B] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#8A6826] whitespace-nowrap shrink-0"
                >
                  Explore Fragrances
                </Link>
              </div>
            )}
          </div>

          {/* Guides & Scent Journal */}
          {articles.length > 0 && (
            <div>
              <div className="flex flex-col justify-between gap-4 border-b border-[#10100E]/10 pb-6 sm:flex-row sm:items-end">
                <div>
                  <h2 className="font-display text-3xl font-semibold text-[#10100E]">
                    Guides &amp; Scent Education
                  </h2>
                </div>
                <Link
                  to="/journal"
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#10100E] hover:text-[#8A6826]"
                >
                  Read All Guides
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-8 grid gap-8 md:grid-cols-3">
                {articles.map((art) => (
                  <article key={art.id} className="group flex flex-col">
                    <Link
                      to={`/journal/${art.slug}`}
                      className="aspect-[4/3] overflow-hidden rounded-2xl bg-[#E9DFD3]"
                    >
                      <img
                        src={art.cover_image}
                        alt={art.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </Link>
                    <p className="mt-4 text-xs text-[#6B655E]">
                      {art.category} · {art.read_time}
                    </p>
                    <Link to={`/journal/${art.slug}`} className="mt-1.5">
                      <h3 className="font-display text-2xl font-semibold text-[#10100E] group-hover:text-[#8A6826] transition-colors">
                        {art.title}
                      </h3>
                    </Link>
                    <p className="mt-2 text-sm text-[#4A453E] line-clamp-2">{art.excerpt}</p>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
