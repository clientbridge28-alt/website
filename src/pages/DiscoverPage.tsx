import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw, Sparkles } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { SEOHead } from '../components/SEOHead';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types';

type GenderChoice = 'all' | 'men' | 'women' | 'unisex';
type OccasionChoice = 'all' | 'daily' | 'evening' | 'sport' | 'gifting';
type BudgetChoice = 'all' | '2500' | '2800';

interface NoteAccord {
  id: string;
  label: string;
  subtitle: string;
  keywords: string[];
}

const NOTE_ACCORDS: NoteAccord[] = [
  {
    id: 'citrus-marine',
    label: 'Citrus & Marine',
    subtitle: 'Bergamot · Sea Salt · Ozonic',
    keywords: ['citrus', 'bergamot', 'marine', 'sea salt', 'aquatic', 'lemon', 'ozonic', 'mint', 'neroli', 'mandarin', 'grapefruit', 'fresh'],
  },
  {
    id: 'oud-smoky',
    label: 'Oud & Smoky Woods',
    subtitle: 'Agarwood · Incense · Cedar',
    keywords: ['oud', 'smoke', 'smoky', 'incense', 'cedar', 'sandalwood', 'vetiver', 'agarwood', 'wood', 'patchouli', 'cypress'],
  },
  {
    id: 'amber-spice',
    label: 'Amber & Warm Spice',
    subtitle: 'Cardamom · Ambergris · Tonka',
    keywords: ['amber', 'ambergris', 'spice', 'spiced', 'cardamom', 'cinnamon', 'nutmeg', 'pepper', 'vanilla', 'tonka'],
  },
  {
    id: 'rose-floral',
    label: 'Rose & Velvet Florals',
    subtitle: 'Damascus Rose · Jasmine · Iris',
    keywords: ['rose', 'floral', 'jasmine', 'geranium', 'iris', 'violet', 'peony', 'lavender', 'blossom'],
  },
  {
    id: 'leather-musk',
    label: 'Leather & Clean Musk',
    subtitle: 'Soft Suede · White Musk · Oakmoss',
    keywords: ['leather', 'suede', 'musk', 'oakmoss', 'cashmere', 'clean'],
  },
  {
    id: 'saffron-honey',
    label: 'Saffron & Honeyed Resin',
    subtitle: 'Saffron · Golden Honey · Praline',
    keywords: ['saffron', 'honey', 'praline', 'benzoin', 'labdanum', 'caramel', 'dates', 'resin', 'sweet'],
  },
];

const OCCASION_SLUGS: Record<Exclude<OccasionChoice, 'all'>, string[]> = {
  daily: ['blu-mare', 'blu-sea', 'silver-coast', 'pure-aura', 'gentlemen', 'rose-whisper'],
  evening: ['oud-x', 'midnight-aura', 'shadow-x', 'qamrah', 'red-signature', 'golden-drop', 'sabaya-rose'],
  sport: ['pure-sport', 'blu-mare', 'blu-sea', 'silver-coast'],
  gifting: ['silver-coast', 'rose-whisper', 'qamrah', 'golden-drop', 'gentlemen', 'oud-x'],
};

const LAYERING_PAIRINGS = [
  {
    title: 'Twilight Velvet',
    pair: 'Midnight Aura + Rose Whisper',
    ratio: '1 spray Midnight Aura base · 2 sprays Rose Whisper',
    description: 'Anchors cool sapphire Damascus rose in smoky dark oud and warm amber resin.',
    slugs: ['midnight-aura', 'rose-whisper'],
  },
  {
    title: 'Gilded Horizon',
    pair: 'Shadow X + Silver Coast',
    ratio: '1 spray Shadow X base · 2 sprays Silver Coast',
    description: 'Lifts spiced smoked woods with bright coastal greenery and sunset amber.',
    slugs: ['shadow-x', 'silver-coast'],
  },
  {
    title: 'Amber Tide',
    pair: 'Golden Drop + Blu Mare',
    ratio: '1 spray Golden Drop base · 2 sprays Blu Mare',
    description: 'Contrasts crisp Mediterranean sea salt against warm honeyed sandalwood.',
    slugs: ['golden-drop', 'blu-mare'],
  },
];

export function DiscoverPage() {
  const { addToCart } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [preferredGender, setPreferredGender] = useState<GenderChoice>('all');
  const [selectedNotes, setSelectedNotes] = useState<string[]>(['citrus-marine']);
  const [occasion, setOccasion] = useState<OccasionChoice>('all');
  const [budget, setBudget] = useState<BudgetChoice>('all');
  const [showAllMatches, setShowAllMatches] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []))
      .finally(() => setLoading(false));
  }, []);

  const toggleNote = (noteId: string) => {
    setSelectedNotes((prev) =>
      prev.includes(noteId) ? prev.filter((id) => id !== noteId) : [...prev, noteId]
    );
    setShowAllMatches(false);
  };

  const resetFilters = () => {
    setPreferredGender('all');
    setSelectedNotes([]);
    setOccasion('all');
    setBudget('all');
    setShowAllMatches(false);
  };

  const rankedRecommendations = useMemo(() => {
    const scored = products
      .filter((p) => {
        if (preferredGender !== 'all' && p.gender !== preferredGender) return false;
        if (budget === '2500' && p.price_pkr > 2500) return false;
        if (budget === '2800' && p.price_pkr < 2800) return false;
        return true;
      })
      .map((p) => {
        const haystack = [
          p.fragrance_family,
          p.scent_profile,
          p.top_notes,
          p.heart_notes,
          p.base_notes,
          p.subtitle,
          p.description,
        ]
          .join(' ')
          .toLowerCase();

        const matchedNoteLabels: string[] = [];
        let noteScore = 0;

        for (const noteId of selectedNotes) {
          const accord = NOTE_ACCORDS.find((a) => a.id === noteId);
          if (!accord) continue;
          const hits = accord.keywords.filter((kw) => haystack.includes(kw)).length;
          if (hits > 0) {
            noteScore += hits * 2 + 3;
            matchedNoteLabels.push(accord.label);
          }
        }

        let occasionScore = 0;
        if (occasion !== 'all') {
          if (OCCASION_SLUGS[occasion].includes(p.slug)) {
            occasionScore = 4;
          } else if (occasion === 'evening' && p.is_featured === 1) {
            occasionScore = 2;
          }
        }

        const score = noteScore + occasionScore + (p.is_featured ? 1 : 0);

        return {
          product: p,
          score,
          matchedNoteLabels,
          matchesAllSelectedNotes:
            selectedNotes.length === 0 || matchedNoteLabels.length > 0,
          matchesOccasion:
            occasion === 'all' || OCCASION_SLUGS[occasion].includes(p.slug),
        };
      });

    // If notes are selected, prioritize scents matching at least one selected note
    const strictMatches =
      selectedNotes.length > 0
        ? scored.filter((item) => item.matchedNoteLabels.length > 0)
        : scored;

    const finalPool = strictMatches.length > 0 ? strictMatches : scored;

    return finalPool.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.product.price_pkr - b.product.price_pkr;
    });
  }, [products, preferredGender, selectedNotes, occasion, budget]);

  const displayedRecommendations = showAllMatches
    ? rankedRecommendations
    : rankedRecommendations.slice(0, 4);

  const hasActiveFilters =
    preferredGender !== 'all' ||
    selectedNotes.length > 0 ||
    occasion !== 'all' ||
    budget !== 'all';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <SEOHead
        title="Scent Finder & Perfume Layering Guide Pakistan | Al Fajr Scents"
        description="Discover your ideal Al Fajr Scents 50ml Eau de Parfum by fragrance notes, collection, budget, and occasion, plus curated oud & floral layering rituals."
        keywords="perfume finder Pakistan, oud layering guide Pakistan, long lasting Eau de Parfum Pakistan, luxury perfumes in Pakistan, Al Fajr Scents"
        canonicalPath="/discover"
      />

      <div className="border-b border-[#10100E]/10 pb-6 sm:pb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-[#302018]/70">Olfactory Consultation</p>
        <h1 className="mt-2 font-display text-3xl font-normal text-[#10100E] sm:text-5xl">
          Find Your Signature Scent
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[#302018]/80">
          Filter by collection, preferred fragrance notes, occasion, and PKR budget to pinpoint your signature 50ml Eau de Parfum.
        </p>
      </div>

      {/* Interactive Multi-Filter Consultation */}
      <div className="mt-8 grid gap-6 border border-[#10100E]/10 bg-[#FAF8F5] p-4 sm:mt-10 sm:gap-8 sm:p-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          {/* 1. Collection / Audience */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#10100E]">
                1. Collection Preference
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex min-h-[36px] items-center gap-1.5 text-xs uppercase tracking-[0.12em] text-[#302018]/75 underline underline-offset-4 hover:text-[#10100E] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              )}
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {[
                { id: 'all', label: 'All' },
                { id: 'men', label: 'Men' },
                { id: 'women', label: 'Women' },
                { id: 'unisex', label: 'Unisex' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setPreferredGender(opt.id as GenderChoice);
                    setShowAllMatches(false);
                  }}
                  className={`min-h-[44px] px-2 py-2.5 text-center text-xs uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                    preferredGender === opt.id
                      ? 'bg-[#10100E] text-[#FAF8F5]'
                      : 'border border-[#10100E]/15 bg-white text-[#302018] hover:border-[#10100E]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Preferred Fragrance Notes (Multi-Select) */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#10100E]">
              2. Preferred Fragrance Notes
            </p>
            <p className="mt-1 text-xs text-[#302018]/70">
              Select one or more accords to rank matching compositions.
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {NOTE_ACCORDS.map((accord) => {
                const active = selectedNotes.includes(accord.id);
                return (
                  <button
                    key={accord.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleNote(accord.id)}
                    className={`min-h-[48px] px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#10100E] text-[#FAF8F5]'
                        : 'border border-[#10100E]/15 bg-white text-[#302018] hover:border-[#10100E]'
                    }`}
                  >
                    <span className="block text-xs font-medium uppercase tracking-[0.11em]">
                      {accord.label}
                    </span>
                    <span
                      className={`mt-0.5 block text-[11px] ${
                        active ? 'text-[#FAF8F5]/75' : 'text-[#302018]/65'
                      }`}
                    >
                      {accord.subtitle}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Occasion */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#10100E]">
              3. Occasion &amp; Setting
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {[
                { id: 'all', label: 'Any Occasion' },
                { id: 'daily', label: 'Daily / Office' },
                { id: 'evening', label: 'Evening / Events' },
                { id: 'sport', label: 'Active / Crisp' },
                { id: 'gifting', label: 'Luxury Gifting' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setOccasion(opt.id as OccasionChoice);
                    setShowAllMatches(false);
                  }}
                  className={`min-h-[44px] px-3 py-2.5 text-center text-xs uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                    occasion === opt.id
                      ? 'bg-[#10100E] text-[#FAF8F5]'
                      : 'border border-[#10100E]/15 bg-white text-[#302018] hover:border-[#10100E]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Budget (PKR) */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#10100E]">
              4. Price Range (PKR)
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[
                { id: 'all', label: 'All Prices' },
                { id: '2500', label: 'Rs. 2,500' },
                { id: '2800', label: 'Rs. 2,800' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setBudget(opt.id as BudgetChoice);
                    setShowAllMatches(false);
                  }}
                  className={`min-h-[44px] px-2 py-2 text-center text-[11px] sm:text-xs uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                    budget === opt.id
                      ? 'bg-[#10100E] text-[#FAF8F5]'
                      : 'border border-[#10100E]/15 bg-white text-[#302018] hover:border-[#10100E]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <p className="border-t border-[#10100E]/10 pt-4 text-xs leading-relaxed text-[#302018]/75">
            {occasion === 'gifting'
              ? 'Every 50ml Eau de Parfum ships inside our signature matte-black embossed Al Fajr presentation case—ready for gifting.'
              : occasion === 'evening'
              ? 'Evening selections highlight deep amber, smoked oud, saffron, and warm spiced resins with enduring projection.'
              : occasion === 'sport'
              ? 'Active and crisp selections emphasize marine freshness, bergamot lift, and clean woods suited to warm weather.'
              : 'Every Al Fajr Scents bottle is blended in Eau de Parfum concentration for dependable daily sillage across Pakistan.'}
          </p>
        </div>

        {/* Recommendations Grid */}
        <div className="lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#302018]/80">
              <Sparkles className="h-3.5 w-3.5 text-[#C6A46A]" />
              Recommended For Your Profile ({rankedRecommendations.length})
            </p>
            {rankedRecommendations.length > 4 && (
              <button
                type="button"
                onClick={() => setShowAllMatches((v) => !v)}
                className="text-xs uppercase tracking-[0.14em] text-[#10100E] underline underline-offset-4 hover:text-[#302018] cursor-pointer"
              >
                {showAllMatches ? 'Show Top 4' : `Show All ${rankedRecommendations.length}`}
              </button>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-6">
              {[1, 2].map((i) => (
                <div key={i} className="aspect-[4/5] animate-pulse bg-[#E9DFD3]" />
              ))}
            </div>
          ) : displayedRecommendations.length === 0 ? (
            <div className="border border-[#10100E]/15 bg-white p-8 text-center">
              <p className="font-display text-2xl text-[#10100E]">
                No exact match within that narrow filter
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#302018]/75">
                Try broadening your price range or clearing a filter to inspect all matching fragrances.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex min-h-[44px] items-center bg-[#10100E] px-6 py-2.5 text-xs uppercase tracking-[0.14em] text-[#FAF8F5] hover:bg-[#302018] cursor-pointer"
              >
                Reset Questionnaire
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-6">
              {displayedRecommendations.map((entry) => {
                const { product, matchedNoteLabels } = entry;
                const matchMeta = [
                  matchedNoteLabels.length > 0
                    ? `Matches ${matchedNoteLabels.slice(0, 2).join(' & ')}`
                    : product.fragrance_family,
                  product.gender === 'men'
                    ? 'For Men'
                    : product.gender === 'women'
                      ? 'For Women'
                      : 'Unisex',
                ].join(' · ');

                return (
                  <div key={product.id} className="flex flex-col">
                    <ProductCard product={product} />
                    <p className="mt-1.5 px-1 text-[11px] leading-snug text-[#302018]/75">
                      {matchMeta}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Scent Layering Guide */}
      <section className="mt-16 sm:mt-20">
        <div className="border-b border-[#10100E]/10 pb-6">
          <p className="text-xs uppercase tracking-[0.2em] text-[#C6A46A]">Scent Stacking Ritual</p>
          <h2 className="mt-2 font-display text-3xl text-[#10100E] sm:text-4xl">
            Curated Perfume Layering Combinations
          </h2>
        </div>

        <div className="mt-8 grid gap-4 sm:gap-6 md:grid-cols-3">
          {LAYERING_PAIRINGS.map((combo) => {
            const p1 = products.find((p) => p.slug === combo.slugs[0]);
            const p2 = products.find((p) => p.slug === combo.slugs[1]);
            return (
              <div key={combo.title} className="flex flex-col justify-between border border-[#10100E]/10 bg-[#FAF8F5] p-5 sm:p-6">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[#302018]/70">{combo.pair}</p>
                  <h3 className="mt-2 font-display text-2xl text-[#10100E]">{combo.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#302018]/85">{combo.description}</p>
                  <p className="mt-4 border-t border-[#10100E]/10 pt-3 text-xs text-[#302018]">
                    <strong>Method:</strong> {combo.ratio}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-2">
                  {p1 && p2 ? (
                    <button
                      type="button"
                      onClick={async () => {
                        await addToCart(p1.id, 1, false);
                        await addToCart(p2.id, 1, true);
                      }}
                      className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 bg-[#10100E] px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-[#FAF8F5] hover:bg-[#302018] cursor-pointer"
                    >
                      Add Pair to Bag <ArrowRight className="h-3.5 w-3.5 text-[#C6A46A]" />
                    </button>
                  ) : (
                    <Link
                      to="/shop"
                      className="text-xs uppercase tracking-[0.14em] underline"
                    >
                      Explore Pair
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
