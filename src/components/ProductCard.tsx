import { Link } from 'react-router-dom';
import { Heart, Eye, ShoppingBag } from 'lucide-react';
import type { Product } from '../types';
import { useStore } from '../context/StoreContext';

export function formatPKR(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-PK')}`;
}

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, setQuickViewProduct, wishlistIds, toggleWishlist } = useStore();
  const primaryImage = product.images?.[0];
  const isWishlisted = wishlistIds.includes(product.id);
  const outOfStock = product.stock_quantity <= 0;
  const compareAt = product.compare_at_price_pkr;
  const hasDiscount = typeof compareAt === 'number' && compareAt > product.price_pkr;
  const discountPct = hasDiscount ? Math.round(((compareAt - product.price_pkr) / compareAt) * 100) : 0;

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-[#10100E]/8 bg-white p-2 sm:p-3 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(16,16,14,0.08)]">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#F6F3EE]">
        <Link to={`/products/${product.slug}`} className="block h-full w-full">
          {primaryImage ? (
            <img
              src={primaryImage.image_url}
              alt={primaryImage.alt_text || `${product.name} ${product.concentration} ${product.size_ml}ml`}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <div
              className="flex h-full w-full items-center justify-center text-white/90 font-display text-xl sm:text-2xl"
              style={{ backgroundColor: product.accent_color || '#173A55' }}
            >
              {product.name}
            </div>
          )}
        </Link>

        {/* Subtle Edition Size & Sale Labels */}
        <div className="absolute left-1.5 top-1.5 sm:left-2.5 sm:top-2.5 flex flex-col items-start gap-1">
          <span className="rounded-md bg-[#10100E]/80 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.08em] sm:tracking-[0.1em] text-white backdrop-blur-xs">
            {product.size_ml}ml EDP
          </span>
          {discountPct > 0 && (
            <span className="rounded-md bg-[#8A6826] px-2 py-0.5 sm:px-2.5 sm:py-0.5 text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.08em] text-white shadow-xs">
              {discountPct}% OFF
            </span>
          )}
        </div>

        {/* Functional quick actions */}
        <div className="absolute right-1.5 top-1.5 sm:right-2.5 sm:top-2.5 flex flex-col gap-1 sm:gap-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity duration-200">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/95 text-[#10100E] shadow-sm transition-colors hover:bg-[#10100E] hover:text-white cursor-pointer"
          >
            <Heart className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${isWishlisted ? 'fill-[#C6A46A] text-[#C6A46A]' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label={`Quick view ${product.name}`}
            className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#10100E] shadow-sm transition-colors hover:bg-[#10100E] hover:text-white cursor-pointer"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>

        {/* Out of stock badge */}
        {outOfStock && (
          <div className="absolute bottom-2 left-2 sm:bottom-2.5 sm:left-2.5 rounded-md bg-[#10100E]/90 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[9px] sm:text-[10px] font-semibold tracking-[0.1em] uppercase text-white">
            Sold Out
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between pt-2.5 px-0.5 pb-0.5 sm:pt-3.5 sm:px-1 sm:pb-1">
        <div className="min-w-0">
          <p className="truncate text-[10px] sm:text-[11px] uppercase tracking-[0.08em] sm:tracking-[0.12em] text-[#7A746B]">
            {product.gender === 'men' ? 'Men' : product.gender === 'women' ? 'Women' : 'Unisex'} · {product.fragrance_family}
          </p>
          <Link to={`/products/${product.slug}`} className="mt-0.5 sm:mt-1 block">
            <h3 className="font-sans text-[13px] sm:text-[15px] font-semibold leading-snug text-[#10100E] line-clamp-1 group-hover:text-[#8A6826] transition-colors">
              {product.name}
            </h3>
          </Link>
          <p className="mt-0.5 text-[11px] sm:text-xs text-[#6B655E] line-clamp-1">{product.subtitle}</p>
        </div>

        <div className="mt-2.5 sm:mt-3 pt-2 sm:pt-2.5 border-t border-[#10100E]/8">
          <div className="flex items-baseline justify-between gap-1.5 mb-2 sm:mb-2.5">
            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 min-w-0">
              <span className="tabular-nums text-[13px] sm:text-[15px] font-bold text-[#10100E]">
                {formatPKR(product.price_pkr)}
              </span>
              {hasDiscount && (
                <span className="tabular-nums text-[11px] sm:text-xs text-[#8D8984] line-through">
                  {formatPKR(compareAt)}
                </span>
              )}
            </div>
            <span className="hidden sm:inline text-[11px] text-[#7A746B] shrink-0">{product.concentration}</span>
          </div>
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToCart(product.id, 1, true)}
            className={`flex min-h-[40px] sm:min-h-0 w-full items-center justify-center gap-1.5 sm:gap-2 rounded-md py-2 sm:py-2.5 text-[11px] sm:text-xs font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap ${
              outOfStock
                ? 'bg-[#8D8984] text-white cursor-not-allowed opacity-80'
                : 'bg-[#8A6826] text-white hover:bg-[#6E511B]'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
            {outOfStock ? 'Sold out' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}
