import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { SEOHead } from '../components/SEOHead';
import type { Product } from '../types';

const GENDER_SPOTLIGHTS: Record<
  'men' | 'women' | 'unisex',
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
    featuredScents: 'Pure Sport · Shadow X · Gentlemen · Oud X · Blu Sea',
    boxImage: '/assets/aistudio/file_00000000c48881fab5888950105d9fb5_c04e57fe.png',
    boxAlt: "Al Fajr Scents Men's Collection featuring Pure Sport, Shadow X, and Gentlemen with black gilded box",
    bgClass: 'bg-[#121110] text-white',
    accentClass: 'text-[#C6A46A]',
  },
  women: {
    eyebrow: "Women's Collection",
    title: 'Crafted For Women',
    description:
      'Luminous sapphire florals, cool coastal rose petals, and soft velvet musk—poised 50ml Eau de Parfum signatures inside our gilded calligraphy box.',
    featuredScents: 'Blu Mare · Rose Whisper · Sabaya Rose',
    boxImage: '/assets/aistudio/file_000000003e4c82099c6a6a168954e730_4d8165e2.png',
    boxAlt: "Al Fajr Scents Women's Collection featuring Blu Mare, Rose Whisper, and Sabaya Rose with black gilded box",
    bgClass: 'bg-[#0B1A33] text-white',
    accentClass: 'text-[#F3DFB8]',
  },
  unisex: {
    eyebrow: 'Shared Reserve',
    title: 'Unisex Collection',
    description:
      'Emerald mineral greens, spiced golden amber, and nocturnal resinous warmth—versatile 50ml Eau de Parfum compositions designed to be worn by anyone.',
    featuredScents: 'Silver Coast · Qamrah · Pure Aura · Midnight Aura · Golden Drop · Red Signature',
    boxImage: '/assets/aistudio/file_00000000e0488208bd287c2be2ae862e_49d8e28c.png',
    boxAlt: 'Al Fajr Scents Unisex Reserve featuring Qamrah, Silver Coast, and Pure Aura with black gilded box',
    bgClass: 'bg-[#F4EFE6] text-[#10100E]',
    accentClass: 'text-[#8A6826]',
  },
};

export function ShopPage() {
  const { categories } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [gender, setGender] = useState<string>(searchParams.get('gender') || 'all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(15000);
  const [sort, setSort] = useState(searchParams.get('sort') || 'featured');

  useEffect(() => {
    setCategory(searchParams.get('category') || 'all');
    setGender(searchParams.get('gender') || 'all');
    setQuery(searchParams.get('q') || '');
    setSort(searchParams.get('sort') || 'featured');
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (category !== 'all') params.set('category', category);
    if (gender !== 'all' && ['men', 'women', 'unisex'].includes(gender)) params.set('gender', gender);
    if (inStockOnly) params.set('inStock', 'true');
    if (maxPrice < 15000) params.set('maxPrice', String(maxPrice));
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
    gender === 'men' || gender === 'women' || gender === 'unisex' ? GENDER_SPOTLIGHTS[gender] : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <SEOHead
        title={
          activeSpotlight
            ? `${activeSpotlight.title} — 50ml Eau de Parfum | Al Fajr Scents`
            : 'Shop All Fragrances — 50ml Eau de Parfum | Al Fajr Scents'
        }
        description="Browse the complete Al Fajr Scents Men, Women, and Unisex collection. Filter by collection, fragrance family, and price in PKR across Pakistan."
        canonicalPath="/shop"
      />

      {activeSpotlight ? (
        <div className={`grid items-center gap-8 rounded-2xl p-6 sm:p-10 lg:grid-cols-12 ${activeSpotlight.bgClass}`}>
          <div className="lg:col-span-6">
            <p className={`text-xs font-semibold uppercase tracking-[0.2em] ${activeSpotlight.accentClass}`}>
              {activeSpotlight.eyebrow}
            </p>
            <h1 className="mt-2 font-display text-4xl font-normal sm:text-5xl">
              {activeSpotlight.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed opacity-85">
              {activeSpotlight.description}
            </p>
            <p className={`mt-4 text-xs font-semibold uppercase tracking-[0.14em] ${activeSpotlight.accentClass}`}>
              {activeSpotlight.featuredScents}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleGenderChange('all')}
                className="rounded-md border border-current/25 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] opacity-85 hover:opacity-100 cursor-pointer"
              >
                View All Collections
              </button>
              <Link
                to="/discover"
                className="text-xs font-semibold uppercase tracking-[0.14em] underline underline-offset-4 opacity-85 hover:opacity-100"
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
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="border-b border-[#10100E]/10 pb-8">
          <p className="text-xs uppercase tracking-[0.2em] text-[#302018]/70">The Catalogue</p>
          <h1 className="mt-2 font-display text-4xl font-normal text-[#10100E] sm:text-5xl">
            All Eau de Parfum Creations
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#302018]/80">
            Every bottle is 50ml Eau de Parfum crafted across our Men, Women, and Unisex collections, delivered across Pakistan in our gilded black calligraphy box.
          </p>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="mt-8 flex flex-col gap-5 border-b border-[#10100E]/10 pb-8">
        {/* Primary Collection Gender Tabs (All · Men · Women · Unisex) + Olfactory Family Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by collection">
            {[
              { id: 'all', label: 'All Collections' },
              { id: 'men', label: 'Men' },
              { id: 'women', label: 'Women' },
              { id: 'unisex', label: 'Unisex' },
            ].map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => handleGenderChange(g.id)}
                className={`rounded-md px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  gender === g.id
                    ? 'bg-[#8A6826] text-white'
                    : 'border border-[#10100E]/15 bg-white text-[#302018] hover:border-[#10100E]'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by fragrance family">
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className={`px-3.5 py-2 text-xs uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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
                className={`px-3.5 py-2 text-xs uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#302018]/60" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by note or name..."
              className="w-full border border-[#10100E]/20 bg-[#FAF8F5] py-2 pl-9 pr-3 text-xs text-[#10100E] focus:border-[#10100E] focus:outline-none"
            />
          </div>

          <label className="inline-flex items-center gap-2 border border-[#10100E]/20 bg-[#FAF8F5] px-3 py-2 text-xs text-[#302018] cursor-pointer">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="accent-[#10100E]"
            />
            In Stock Only
          </label>

          <div className="flex items-center gap-2 border border-[#10100E]/20 bg-[#FAF8F5] px-3 py-1.5 text-xs text-[#302018]">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span className="tabular-nums whitespace-nowrap">Max PKR {maxPrice.toLocaleString()}</span>
            <input
              type="range"
              min={5000}
              max={15000}
              step={500}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-20 accent-[#10100E]"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort fragrances"
            className="border border-[#10100E]/20 bg-[#FAF8F5] px-3 py-2 text-xs text-[#10100E] focus:border-[#10100E] focus:outline-none"
          >
            <option value="featured">Featured Order</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest Additions</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-[460px] animate-pulse bg-[#E9DFD3]" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-12 border border-[#10100E]/10 bg-[#FAF8F5] p-12 text-center">
          <p className="font-display text-2xl text-[#10100E]">No matching fragrances found</p>
          <p className="mt-2 text-sm text-[#302018]/75">Try clearing your collection, search, or price filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              handleGenderChange('all');
              handleCategoryChange('all');
              setInStockOnly(false);
              setMaxPrice(15000);
            }}
            className="mt-5 bg-[#10100E] px-6 py-3 text-xs uppercase tracking-[0.14em] text-[#FAF8F5] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
