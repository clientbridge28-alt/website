import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { BundleCard } from '../components/BundleCard';
import { SEOHead } from '../components/SEOHead';
import { PERFUME_BUNDLES } from '../data/bundles';
import type { Product } from '../types';

const GENDER_SPOTLIGHTS: Record<
  'men' | 'women' | 'unisex' | 'bundles',
  {
    eyebrow: string;
    title: string;
    description: string;
    featuredScents: string;
    boxImage: string;
    boxAlt: string;
    bgClass: string;
    accentClass: string;
  }
> = {
  men: {
    eyebrow: "Men's Collection",
    title: 'Crafted For Men',
    description:
      'Structured citrus clarity, smoked agarwood depth, and tailored leather poise—50ml Eau de Parfum extracts built for commanding presence.',
    featuredScents: 'Pure Sport · Gentlemen · Oud X · Midnight Aura · Golden Drop',
    boxImage: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.14.32_PM__2__a13f82bb.jpeg',
    boxAlt: "Al Fajr Scents Men's Collection featuring Shadow, Gentlemen in gilded box, and Pure Sport",
    bgClass: 'bg-[#121110] text-white',
    accentClass: 'text-[#C6A46A]',
  },
  women: {
    eyebrow: "Women's Collection",
    title: 'Crafted For Women',
    description:
      'Luminous sapphire florals, cool coastal rose petals, and soft velvet musk—poised 50ml Eau de Parfum signatures inside our gilded calligraphy box.',
    featuredScents: 'Rose Whisper · Blu Mare · Sabaya Rose',
    boxImage: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.14.32_PM_4950de6d.jpeg',
    boxAlt: "Al Fajr Scents Women's Collection featuring Blu Mare, Sabaya Rose in gilded box, and Rose Whisper",
    bgClass: 'bg-[#0B1A33] text-white',
    accentClass: 'text-[#F3DFB8]',
  },
  unisex: {
    eyebrow: 'Shared Reserve',
    title: 'Unisex Collection',
    description:
      'Emerald mineral greens, spiced golden amber, and nocturnal resinous warmth—versatile 50ml Eau de Parfum compositions designed to be worn by anyone.',
    featuredScents: 'Qamrah · Shadow X · Pure Aura · Blu Sea · Silver Coast · Red Signature',
    boxImage: '/assets/aistudio/Edit_perfume_images_background_a__a725130c_2K_647de7df.jpg',
    boxAlt: 'Al Fajr Scents Unisex Reserve featuring Qamrah, Silver Coast in box, and Pure Aura',
    bgClass: 'bg-[#F4EFE6] text-[#10100E]',
    accentClass: 'text-[#8A6826]',
  },
  bundles: {
    eyebrow: 'Curated Gift Sets · 3 × 50ml EDP',
    title: 'Signature Perfume Bundles',
    description:
      "Hand-paired three-bottle wardrobes across Men's, Women's, and Unisex collections — presented with Al Fajr Scents luxury packaging at flat 50% off.",
    featuredScents: "Men's Signature Trio · Women's Gift Box Trio · Women's Collector Trio · Unisex Reserve Trio",
    boxImage: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.14.32_PM_4950de6d.jpeg',
    boxAlt: "Al Fajr Scents Gift Box Trio Bundle featuring Blu Mare, Sabaya Rose in gilded box, and Rose Whisper",
    bgClass: 'bg-[#121110] text-white',
    accentClass: 'text-[#F3DFB8]',
  },
};

export function ShopPage() {
  const { categories, featuredProducts } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [allCatalog, setAllCatalog] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [gender, setGender] = useState<string>(searchParams.get('gender') || 'all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(6000);
  const [sort, setSort] = useState(searchParams.get('sort') || 'featured');

  useEffect(() => {
    setCategory(searchParams.get('category') || 'all');
    setGender(searchParams.get('gender') || 'all');
    setQuery(searchParams.get('q') || '');
    setSort(searchParams.get('sort') || 'featured');
  }, [searchParams]);

  useEffect(() => {
    fetch('/api/products?sort=featured')
      .then((r) => (r.ok ? r.json() : { products: [] }))
      .then((d) => setAllCatalog(d.products || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (gender === 'bundles') {
      setLoading(false);
      return;
    }
    setLoading(true);
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (category !== 'all') params.set('category', category);
    if (gender !== 'all' && ['men', 'women', 'unisex'].includes(gender)) params.set('gender', gender);
    if (inStockOnly) params.set('inStock', 'true');
    if (maxPrice < 6000) params.set('maxPrice', String(maxPrice));
    params.set('sort', sort);

    fetch(`/api/products?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []))
      .finally(() => setLoading(false));
  }, [query, category, gender, inStockOnly, maxPrice, sort]);

  const handleCategoryChange = (slug: string) => {
    setCategory(slug);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') {
      next.delete('category');
    } else {
      next.set('category', slug);
    }
    setSearchParams(next, { replace: true });
  };

  const handleGenderChange = (nextGender: string) => {
    setGender(nextGender);
    const next = new URLSearchParams(searchParams);
    if (nextGender === 'all') {
      next.delete('gender');
    } else {
      next.set('gender', nextGender);
    }
    setSearchParams(next, { replace: true });
  };

  const activeSpotlight =
    gender === 'men' || gender === 'women' || gender === 'unisex' || gender === 'bundles'
      ? GENDER_SPOTLIGHTS[gender]
      : null;

  const bundleCatalogSource = allCatalog.length > 0 ? allCatalog : featuredProducts;
  const visibleBundles = PERFUME_BUNDLES.filter(
    (b) => gender === 'all' || gender === 'bundles' || b.collection === gender
  );

  const shopSeoMap = {
    men: {
      title: "Best Men's Perfumes in Pakistan — 50ml Eau de Parfum | Al Fajr Scents",
      description:
        "Shop the best long lasting men's perfumes in Pakistan at Al Fajr Scents. Discover Pure Sport, Gentlemen, Oud X, Midnight Aura & Golden Drop 50ml Eau de Parfum with Cash on Delivery.",
      keywords:
        "best men's perfume in Pakistan, men's oud perfume Pakistan, long lasting men Eau de Parfum Pakistan, Pure Sport, Gentlemen, Oud X, Midnight Aura, Golden Drop, buy perfumes online Pakistan cash on delivery",
      canonicalPath: '/shop?gender=men',
      ogImage: GENDER_SPOTLIGHTS.men.boxImage,
    },
    women: {
      title: "Best Women's Perfumes in Pakistan — 50ml Eau de Parfum | Al Fajr Scents",
      description:
        "Explore luxury women's perfumes in Pakistan at Al Fajr Scents. Long lasting 50ml floral & fresh Eau de Parfum including Rose Whisper, Blu Mare & Sabaya Rose.",
      keywords:
        "best women's perfume in Pakistan, luxury perfumes for women Pakistan, long lasting floral perfume Pakistan, Rose Whisper, Blu Mare, Sabaya Rose, Al Fajr Scents",
      canonicalPath: '/shop?gender=women',
      ogImage: GENDER_SPOTLIGHTS.women.boxImage,
    },
    unisex: {
      title: 'Unisex Perfumes & Oud Fragrances in Pakistan | Al Fajr Scents',
      description:
        'Shop long lasting unisex fragrances in Pakistan. Explore Qamrah, Shadow X, Pure Aura, Blu Sea, Silver Coast & Red Signature 50ml Eau de Parfum.',
      keywords:
        'unisex fragrances Pakistan, oud perfume Pakistan, amber spiced perfume Pakistan, Qamrah, Shadow X, Pure Aura, Blu Sea, Silver Coast, Red Signature, 50ml Eau de Parfum Pakistan',
      canonicalPath: '/shop?gender=unisex',
      ogImage: GENDER_SPOTLIGHTS.unisex.boxImage,
    },
    bundles: {
      title: 'Luxury Perfume Gift Bundles & Trio Sets in Pakistan | Al Fajr Scents',
      description:
        "Shop curated 3 × 50ml Eau de Parfum perfume bundles for Men, Women & Unisex at flat 50% off from Al Fajr Scents with nationwide Cash on Delivery.",
      keywords:
        'perfume gift sets Pakistan, luxury perfume bundles Pakistan, 3 bottle perfume deal, men perfume bundle Pakistan, women perfume gift set Pakistan, Al Fajr Scents',
      canonicalPath: '/shop?gender=bundles',
      ogImage: GENDER_SPOTLIGHTS.bundles.boxImage,
    },
    all: {
      title: 'Shop Luxury Perfumes in Pakistan — 50ml Eau de Parfum | Al Fajr Scents',
      description:
        "Browse Al Fajr Scents complete men's, women's & unisex 50ml Eau de Parfum collection in Pakistan. Nationwide Cash on Delivery and Bank Transfer.",
      keywords:
        "luxury perfumes in Pakistan, buy perfumes online Pakistan cash on delivery, 50ml Eau de Parfum Pakistan, long lasting Eau de Parfum Pakistan, Al Fajr Scents",
      canonicalPath: '/shop',
      ogImage: '/assets/aistudio/Edit_perfume_images_background_a__a725130c_2K_647de7df.jpg',
    },
  }[gender === 'men' || gender === 'women' || gender === 'unisex' || gender === 'bundles' ? gender : 'all'];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-14 lg:px-8">
      <SEOHead
        title={shopSeoMap.title}
        description={shopSeoMap.description}
        keywords={shopSeoMap.keywords}
        canonicalPath={shopSeoMap.canonicalPath}
        ogImage={shopSeoMap.ogImage}
      />

      {activeSpotlight ? (
        <div className={`grid items-center gap-6 sm:gap-8 rounded-2xl p-5 sm:p-10 lg:grid-cols-12 ${activeSpotlight.bgClass}`}>
          <div className="lg:col-span-6">
            <p className={`text-xs font-semibold uppercase tracking-[0.2em] ${activeSpotlight.accentClass}`}>
              {activeSpotlight.eyebrow}
            </p>
            <h1 className="mt-2 font-display text-3xl font-normal sm:text-5xl">
              {activeSpotlight.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed opacity-85">
              {activeSpotlight.description}
            </p>
            <p className={`mt-4 text-xs font-semibold uppercase tracking-[0.14em] ${activeSpotlight.accentClass}`}>
              {activeSpotlight.featuredScents}
            </p>
            <div className="mt-5 sm:mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleGenderChange('all')}
                className="min-h-[42px] rounded-md border border-current/25 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] opacity-85 hover:opacity-100 cursor-pointer"
              >
                View All Collections
              </button>
              <Link
                to="/discover"
                className="inline-flex min-h-[42px] items-center text-xs font-semibold uppercase tracking-[0.14em] underline underline-offset-4 opacity-85 hover:opacity-100"
              >
                Take Scent Quiz
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden rounded-xl border border-white/10 shadow-xl">
              <img
                src={activeSpotlight.boxImage}
                alt={activeSpotlight.boxAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-[50%_75%]"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="border-b border-[#10100E]/10 pb-6 sm:pb-8">
          <p className="text-xs uppercase tracking-[0.2em] text-[#302018]/70">The Catalogue</p>
          <h1 className="mt-2 font-display text-3xl font-normal text-[#10100E] sm:text-5xl">
            All Eau de Parfum Creations
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#302018]/80">
            Every bottle is 50ml Eau de Parfum crafted across our Men, Women, and Unisex collections, delivered across Pakistan in our gilded black calligraphy box.
          </p>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="mt-6 sm:mt-8 flex flex-col gap-4 sm:gap-5 border-b border-[#10100E]/10 pb-6 sm:pb-8">
        {/* Primary Collection Gender Tabs (All · Men · Women · Unisex) + Olfactory Family Tabs */}
        <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:gap-4">
          <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0" role="group" aria-label="Filter by collection">
            {[
              { id: 'all', label: 'All Collections' },
              { id: 'men', label: 'Men' },
              { id: 'women', label: 'Women' },
              { id: 'unisex', label: 'Unisex' },
              { id: 'bundles', label: 'Bundles' },
            ].map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => handleGenderChange(g.id)}
                className={`min-h-[40px] sm:min-h-0 rounded-md px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  gender === g.id
                    ? 'bg-[#8A6826] text-white'
                    : 'border border-[#10100E]/15 bg-white text-[#302018] hover:border-[#10100E]'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>

          <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0" role="group" aria-label="Filter by fragrance family">
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className={`min-h-[40px] sm:min-h-0 px-3.5 py-2 text-xs uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                category === 'all'
                  ? 'bg-[#10100E] text-[#FAF8F5]'
                  : 'border border-[#10100E]/15 bg-[#FAF8F5] text-[#302018] hover:border-[#10100E]'
              }`}
            >
              All Families
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.slug)}
                className={`min-h-[40px] sm:min-h-0 px-3.5 py-2 text-xs uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  category === cat.slug
                    ? 'bg-[#10100E] text-[#FAF8F5]'
                    : 'border border-[#10100E]/15 bg-[#FAF8F5] text-[#302018] hover:border-[#10100E]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Search, Stock, Price, Sort */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="relative w-full sm:w-64 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#302018]/60" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by note or name..."
              className="min-h-[42px] sm:min-h-0 w-full border border-[#10100E]/20 bg-[#FAF8F5] py-2 pl-9 pr-3 text-base sm:text-xs text-[#10100E] focus:border-[#10100E] focus:outline-none"
            />
          </div>

          <label className="inline-flex min-h-[40px] sm:min-h-0 items-center gap-2 border border-[#10100E]/20 bg-[#FAF8F5] px-3 py-2 text-xs text-[#302018] cursor-pointer">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="accent-[#10100E]"
            />
            In Stock Only
          </label>

          <div className="flex min-h-[40px] sm:min-h-0 flex-1 sm:flex-none items-center justify-between gap-2 border border-[#10100E]/20 bg-[#FAF8F5] px-3 py-1.5 text-xs text-[#302018]">
            <div className="flex items-center gap-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
              <span className="tabular-nums whitespace-nowrap">Max Rs. {maxPrice.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={2500}
              max={6000}
              step={100}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-20 sm:w-20 accent-[#10100E]"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort fragrances"
            className="min-h-[40px] sm:min-h-0 w-full sm:w-auto border border-[#10100E]/20 bg-[#FAF8F5] px-3 py-2 text-base sm:text-xs text-[#10100E] focus:border-[#10100E] focus:outline-none"
          >
            <option value="featured">Featured Order</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest Additions</option>
          </select>
        </div>
      </div>

      {/* Product or Bundle Grid */}
      {gender === 'bundles' ? (
        <div className="mt-7 sm:mt-10">
          <div className="mb-5 flex items-baseline justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#10100E] sm:text-3xl">
              Curated 3 × 50ml Trio Bundles
            </h2>
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6826]">
              4 Sets · 50% Off
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-8 lg:grid-cols-4">
            {PERFUME_BUNDLES.map((bundle) => (
              <BundleCard key={bundle.id} bundle={bundle} catalog={bundleCatalogSource} />
            ))}
          </div>
        </div>
      ) : loading ? (
        <div className="mt-8 sm:mt-12 grid grid-cols-2 gap-3 sm:gap-8 lg:grid-cols-3">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-[320px] sm:h-[460px] animate-pulse rounded-2xl bg-[#E9DFD3]" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-10 sm:mt-12 border border-[#10100E]/10 bg-[#FAF8F5] p-8 sm:p-12 text-center">
          <p className="font-display text-2xl text-[#10100E]">No matching fragrances found</p>
          <p className="mt-2 text-sm text-[#302018]/75">Try clearing your collection, search, or price filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              handleGenderChange('all');
              handleCategoryChange('all');
              setInStockOnly(false);
              setMaxPrice(6000);
            }}
            className="mt-5 min-h-[44px] bg-[#10100E] px-6 py-3 text-xs uppercase tracking-[0.14em] text-[#FAF8F5] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="mt-7 sm:mt-10 grid grid-cols-2 gap-3 sm:gap-8 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {!query.trim() && category === 'all' && visibleBundles.length > 0 && (
            <section className="mt-12 sm:mt-16 border-t border-[#10100E]/10 pt-10">
              <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6826]">
                    3 × 50ml Gift &amp; Collector Sets
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-[#10100E] sm:text-3xl">
                    {gender === 'all'
                      ? 'Signature Perfume Bundles'
                      : `${gender === 'men' ? "Men's" : gender === 'women' ? "Women's" : 'Unisex'} Signature Bundles`}
                  </h2>
                </div>
                {gender !== 'all' && (
                  <button
                    type="button"
                    onClick={() => handleGenderChange('bundles')}
                    className="text-left sm:text-right text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6826] hover:text-[#10100E] cursor-pointer"
                  >
                    View All 4 Bundles →
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
                {visibleBundles.map((bundle) => (
                  <BundleCard key={`shop-${bundle.id}`} bundle={bundle} catalog={bundleCatalogSource} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
