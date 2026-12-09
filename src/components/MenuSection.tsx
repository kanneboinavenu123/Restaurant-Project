import { Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { MenuCategory, MenuItem } from '../shared/types';
import { filterMenuItems, formatCurrency } from '../shared/validation';
import { ResilientImage } from './ResilientImage';

interface MenuSectionProps {
  items: MenuItem[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onReserveClick?: () => void;
}

const CATEGORY_FILTERS: ('All' | MenuCategory)[] = [
  'All',
  'Starters',
  'Main Course',
  'Beverages',
];

const CATEGORY_SHOWCASE: Record<
  MenuCategory,
  { image: string; alt: string; subtitle: string }
> = {
  Starters: {
    image: '/src/assets/images/dish_starters_showcase_1796795512392.jpg',
    alt: 'Charred heirloom cauliflower with whipped tahini and herb-crusted sourdough crostini',
    subtitle: 'Small plates, hearth flatbreads, and market salads meant for sharing.',
  },
  'Main Course': {
    image: '/src/assets/images/dish_mains_showcase_1796795511493.jpg',
    alt: 'Pan-seared Atlantic salmon and wood-roasted heritage chicken with saffron jus',
    subtitle: 'Open-oak roasted proteins, handmade saffron pasta, and braised classics.',
  },
  Beverages: {
    image: '/src/assets/images/dish_beverages_showcase_1796795513123.jpg',
    alt: 'Smoked rosemary citrus spritz and hibiscus cardamom cooler on a dark stone bar',
    subtitle: 'Zero-proof botanical infusions, cold-brew tonics, and orchard spritzes.',
  },
};

export function MenuSection({
  items,
  loading,
  error,
  onRetry,
  onReserveClick,
}: MenuSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | MenuCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = useMemo(
    () => filterMenuItems(items, selectedCategory, searchQuery),
    [items, selectedCategory, searchQuery],
  );

  const visibleCategories: MenuCategory[] =
    selectedCategory === 'All'
      ? ['Starters', 'Main Course', 'Beverages']
      : [selectedCategory];

  return (
    <section aria-labelledby="menu-heading" className="py-12 sm:py-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E4E1D8]">
          <div className="space-y-3 max-w-xl">
            <p className="text-xs font-medium tracking-wide text-[#5C5A54]">
              Seasonal Offerings · Updated Weekly
            </p>
            <h1
              id="menu-heading"
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181816] text-balance"
            >
              Our Kitchen &amp; Bar Menu
            </h1>
            <p className="text-sm sm:text-base text-[#5C5A54] leading-relaxed">
              Prepared fresh daily with Willamette Valley produce, stone-milled grains, and wood-fired depth.
            </p>
          </div>

          {/* Interactive Filter & Search Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div
              role="group"
              aria-label="Filter menu by category"
              className="inline-flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 bg-[#EFEDE6] border border-[#E4E1D8] rounded-lg shrink-0"
            >
              {CATEGORY_FILTERS.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] ${
                      isActive
                        ? 'bg-white text-[#181816] shadow-xs font-semibold'
                        : 'text-[#5C5A54] hover:text-[#181816]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div className="relative min-w-[210px]">
              <label htmlFor="menu-search" className="sr-only">
                Search menu dishes
              </label>
              <Search
                className="w-4 h-4 text-[#5C5A54] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="menu-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dishes..."
                className="w-full pl-9 pr-8 py-2 text-sm bg-white border border-[#E4E1D8] rounded-lg text-[#181816] placeholder:text-[#8A867C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear dish search"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5C5A54] hover:text-[#181816] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="py-12 grid grid-cols-1 md:grid-cols-2 gap-6" aria-busy="true">
            {[1, 2, 3, 4].map((skeleton) => (
              <div
                key={skeleton}
                className="p-6 rounded-xl bg-white border border-[#E4E1D8] animate-pulse space-y-3"
              >
                <div className="h-5 w-1/2 bg-[#EFEDE6] rounded" />
                <div className="h-4 w-full bg-[#EFEDE6] rounded" />
                <div className="h-4 w-2/3 bg-[#EFEDE6] rounded" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="my-10 p-8 rounded-xl bg-white border border-[#E4E1D8] text-center space-y-4">
            <p className="text-base font-medium text-[#181816]">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#133024] rounded-md transition-colors cursor-pointer"
            >
              Retry Loading Menu
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredItems.length === 0 && (
          <div className="my-12 p-10 rounded-xl bg-white border border-[#E4E1D8] text-center space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#181816]">
              No matching dishes found
            </h2>
            <p className="text-sm text-[#5C5A54]">
              Try clearing your search or switching back to all menu categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="mt-2 px-4 py-2 text-sm font-medium text-[#1B4332] border border-[#1B4332] rounded-md hover:bg-[#EAF0EC] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Categorized Menu Groups */}
        {!loading && !error && filteredItems.length > 0 && (
          <div className="mt-10 space-y-14">
            {visibleCategories.map((category) => {
              const groupItems = filteredItems.filter((item) => item.category === category);
              if (groupItems.length === 0) return null;

              const showcase = CATEGORY_SHOWCASE[category];

              return (
                <div key={category} className="space-y-6">
                  {/* Category Header with editorial 4:3 photograph */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pb-6 border-b border-[#E4E1D8]">
                    <div className="lg:col-span-4">
                      <div className="aspect-4/3 rounded-xl overflow-hidden border border-[#E4E1D8] bg-[#EFEDE6]">
                        <ResilientImage
                          src={showcase.image}
                          alt={showcase.alt}
                          className="w-full h-full object-cover"
                          fallbackTitle={category}
                        />
                      </div>
                    </div>
                    <div className="lg:col-span-8 space-y-2">
                      <div className="flex items-baseline justify-between gap-4">
                        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#181816]">
                          {category}
                        </h2>
                        <span className="text-xs font-medium text-[#5C5A54] tabular-nums">
                          {groupItems.length} {groupItems.length === 1 ? 'selection' : 'selections'}
                        </span>
                      </div>
                      <p className="text-sm sm:text-base text-[#5C5A54] max-w-2xl">
                        {showcase.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Dish Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {groupItems.map((item) => (
                      <article
                        key={item.id}
                        className="p-6 rounded-xl bg-white border border-[#E4E1D8] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#C9C4B8] flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-4">
                            <h3 className="font-display text-lg font-semibold text-[#181816] leading-snug">
                              {item.name}
                            </h3>
                            <span className="text-base font-semibold text-[#181816] tabular-nums shrink-0">
                              {formatCurrency(item.price)}
                            </span>
                          </div>
                          <p className="text-sm text-[#5C5A54] leading-relaxed">
                            {item.description}
                          </p>
                        </div>

                        <div className="pt-2 flex items-center gap-2 text-xs text-[#5C5A54]">
                          <span>{item.category}</span>
                          {item.dietary && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-[#1B4332]">{item.dietary}</span>
                            </>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Reservation Prompt */}
        {onReserveClick && (
          <div className="mt-14 p-8 rounded-xl bg-[#EFEDE6] border border-[#E4E1D8] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-semibold text-[#181816]">
                Planning dinner with us?
              </h2>
              <p className="text-sm text-[#5C5A54]">
                Submit a table inquiry online and our host stand will confirm your seating time.
              </p>
            </div>
            <button
              type="button"
              onClick={onReserveClick}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#133024] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reserve a Table
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
