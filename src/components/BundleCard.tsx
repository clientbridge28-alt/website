import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Check } from 'lucide-react';
import type { Product } from '../types';
import { resolveBundleMetrics, type PerfumeBundle } from '../data/bundles';
import { useStore } from '../context/StoreContext';
import { formatPKR } from './ProductCard';

interface BundleCardProps {
  bundle: PerfumeBundle;
  catalog: Product[];
}

export function BundleCard({ bundle, catalog }: BundleCardProps) {
  const { addBundleToCart } = useStore();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const metrics = resolveBundleMetrics(bundle, catalog);

  const handleAddBundle = async () => {
    if (adding || !metrics.allInStock) return;
    setAdding(true);
    try {
      let idsToAdd = metrics.productIds;
      if (idsToAdd.length !== bundle.scentSlugs.length) {
        const res = await fetch('/api/products?sort=featured');
        if (res.ok) {
          const data = await res.json();
          const fetched: Product[] = data.products || [];
          const fresh = resolveBundleMetrics(bundle, fetched);
          if (!fresh.allInStock) {
            return;
          }
          idsToAdd = fresh.productIds;
        }
      }
      if (idsToAdd.length > 0) {
        const ok = await addBundleToCart(idsToAdd, bundle.title, true);
        if (ok) {
          setAdded(true);
          window.setTimeout(() => setAdded(false), 1800);
        }
      }
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-[#10100E]/10 bg-white p-2.5 sm:p-3 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(16,16,14,0.08)]">
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F6F3EE]">
        <img
          src={bundle.image}
          alt={bundle.imageAlt}
          loading="lazy"
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] ${
            bundle.imagePosition || 'object-center'
          }`}
        />

        {/* Subtle Pack & Sale Labels */}
        <div className="absolute left-2 top-2 sm:left-2.5 sm:top-2.5 flex flex-col items-start gap-1">
          <span className="rounded-md bg-[#10100E]/85 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.08em] text-white backdrop-blur-xs">
            3 × 50ml Trio
          </span>
          {metrics.discountPct > 0 && (
            <span className="rounded-md bg-[#8A6826] px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.08em] text-white shadow-xs">
              {metrics.discountPct}% OFF
            </span>
          )}
        </div>

        {!metrics.allInStock && (
          <div className="absolute bottom-2 left-2 rounded-md bg-[#10100E]/90 px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.1em] text-white">
            Limited Stock
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between pt-3 px-0.5 pb-0.5 sm:pt-3.5 sm:px-1 sm:pb-1">
        <div className="min-w-0">
          <p className="truncate text-[10px] sm:text-[11px] uppercase tracking-[0.1em] text-[#8A6826] font-semibold">
            {bundle.collectionLabel} · Bundle
          </p>
          <h3 className="mt-0.5 font-sans text-[14px] sm:text-[16px] font-semibold leading-snug text-[#10100E] line-clamp-1">
            {bundle.title}
          </h3>
          <p className="mt-1 text-[11px] sm:text-xs font-medium text-[#302018] line-clamp-1">
            {bundle.scentSlugs.map((slug, idx) => (
              <span key={slug}>
                {idx > 0 && ' · '}
                <Link
                  to={`/products/${slug}`}
                  className="hover:text-[#8A6826] hover:underline underline-offset-2"
                >
                  {bundle.scentNames[idx]}
                </Link>
              </span>
            ))}
          </p>
          <p className="mt-1 hidden sm:block text-xs leading-relaxed text-[#6B655E] line-clamp-2">
            {bundle.tagline}
          </p>
        </div>

        <div className="mt-3 pt-2.5 border-t border-[#10100E]/8">
          <div className="flex items-baseline justify-between gap-1.5 mb-2.5">
            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 min-w-0">
              <span className="tabular-nums text-[14px] sm:text-[16px] font-bold text-[#10100E]">
                {formatPKR(metrics.pricePkr)}
              </span>
              {metrics.compareAtPkr > metrics.pricePkr && (
                <span className="tabular-nums text-[11px] sm:text-xs text-[#8D8984] line-through">
                  {formatPKR(metrics.compareAtPkr)}
                </span>
              )}
            </div>
            <span className="hidden sm:inline text-[11px] text-[#7A746B] shrink-0">3 × 50ml</span>
          </div>

          <button
            type="button"
            disabled={!metrics.allInStock || adding}
            onClick={handleAddBundle}
            className={`flex min-h-[44px] w-full items-center justify-center gap-1.5 sm:gap-2 rounded-md py-2 sm:py-2.5 text-[11px] sm:text-xs font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap ${
              !metrics.allInStock
                ? 'bg-[#8D8984] text-white cursor-not-allowed opacity-80'
                : added
                  ? 'bg-[#1F5132] text-white'
                  : 'bg-[#8A6826] text-white hover:bg-[#6E511B]'
            }`}
          >
            {added ? (
              <>
                <Check className="h-3.5 w-3.5 shrink-0" />
                Bundle Added
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
                {!metrics.allInStock ? 'Sold out' : adding ? 'Adding Trio...' : 'Add Bundle to Cart'}
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
