import { ArrowRight } from 'lucide-react';
import { RESTAURANT_INFO } from '../shared/menuData';
import type { AppView } from './Navbar';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onNavigate: (view: AppView, scrollTarget?: string) => void;
}

const HERO_IMAGE = '/src/assets/images/hero_urban_spoon_dining_1796795512448.jpg';

export function HeroSection({ onNavigate }: HeroSectionProps) {
  return (
    <section aria-labelledby="hero-heading" className="border-b border-[#E4E1D8]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left editorial proposition */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-8">
            <div className="space-y-5">
              <p className="text-xs font-medium tracking-wide text-[#5C5A54]">
                {RESTAURANT_INFO.neighborhood} · {RESTAURANT_INFO.cuisineType}
              </p>

              <h1
                id="hero-heading"
                className="font-display text-[clamp(2.4rem,4.2vw,3.75rem)] leading-[1.08] font-semibold tracking-tight text-[#181816] text-balance"
              >
                Seasonal plates cooked over open oak fire.
              </h1>

              <p className="text-base sm:text-lg text-[#5C5A54] leading-relaxed max-w-prose">
                {RESTAURANT_INFO.welcomeMessage}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('contact', 'table-inquiry-form')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#133024] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B4332]"
              >
                Reserve a Table
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="inline-flex items-center justify-center px-5 py-3 text-sm font-medium text-[#181816] border border-[#D8D4CA] bg-white hover:bg-[#EFEDE6] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
              >
                Explore Menu
              </button>
            </div>
          </div>

          {/* Right 16:9 culinary focal image */}
          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[280px] sm:min-h-[360px] lg:min-h-[430px] rounded-xl overflow-hidden border border-[#E4E1D8] bg-[#EFEDE6]">
              <ResilientImage
                src={HERO_IMAGE}
                alt="Urban Spoon limestone dining table laid with seasonal wood-fired dishes, handmade stoneware, and fresh herbs"
                className="w-full h-full object-cover"
                fallbackTitle="Urban Spoon Dining Table"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column info strip below hero split */}
        <div className="mt-10 pt-8 border-t border-[#E4E1D8] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs font-medium text-[#5C5A54]">Location</p>
            <p className="mt-1 text-sm font-semibold text-[#181816]">
              {RESTAURANT_INFO.addressLine1}
            </p>
            <p className="text-xs text-[#5C5A54]">{RESTAURANT_INFO.addressLine2}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#5C5A54]">Opening Hours</p>
            <p className="mt-1 text-sm font-semibold text-[#181816] tabular-nums">
              {RESTAURANT_INFO.hoursSummary}
            </p>
            <p className="text-xs text-[#5C5A54]">Closed Mondays</p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#5C5A54]">Reservations Desk</p>
            <p className="mt-1 text-sm font-semibold text-[#181816] tabular-nums">
              {RESTAURANT_INFO.phone}
            </p>
            <p className="text-xs text-[#5C5A54]">{RESTAURANT_INFO.email}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#5C5A54]">Kitchen Focus</p>
            <p className="mt-1 text-sm font-semibold text-[#181816]">
              Hearth, Grain &amp; Botanicals
            </p>
            <p className="text-xs text-[#5C5A54]">Menus updated weekly</p>
          </div>
        </div>
      </div>
    </section>
  );
}
