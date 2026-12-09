import { RESTAURANT_INFO } from '../shared/menuData';
import { ResilientImage } from './ResilientImage';

interface AboutSectionProps {
  onReserveClick?: () => void;
  onMenuClick?: () => void;
}

const INTERIOR_IMAGE = '/src/assets/images/about_urban_spoon_interior_1796795513863.jpg';

export function AboutSection({ onReserveClick, onMenuClick }: AboutSectionProps) {
  return (
    <section aria-labelledby="about-heading" className="py-12 sm:py-16 lg:py-20 border-b border-[#E4E1D8]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left 4:3 Architectural Interior Image */}
          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] sm:min-h-[380px] rounded-xl overflow-hidden border border-[#E4E1D8] bg-[#EFEDE6]">
              <ResilientImage
                src={INTERIOR_IMAGE}
                alt="Urban Spoon dining room with solid oak tables, forest green banquettes, brass pendant lights, and open kitchen"
                className="w-full h-full object-cover"
                fallbackTitle="Urban Spoon Dining Room"
              />
            </div>
          </div>

          {/* Right Narrative & Culinary Pillars */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
            <div className="space-y-4">
              <p className="text-xs font-medium tracking-wide text-[#5C5A54]">
                About Urban Spoon · {RESTAURANT_INFO.cuisineType}
              </p>
              <h2
                id="about-heading"
                className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181816] text-balance"
              >
                Neighborhood dining built around real fire and seasonal craft.
              </h2>
              <p className="text-sm sm:text-base text-[#5C5A54] leading-relaxed">
                Opened in Portland’s Pearl District, Urban Spoon brings together a wood-hearth
                kitchen, handmade pasta bench, and botanical beverage bar in a sunlit room designed
                for unhurried meals.
              </p>
            </div>

            <div className="space-y-5 pt-2 border-t border-[#E4E1D8]">
              {RESTAURANT_INFO.aboutHighlights.map((highlight) => (
                <div key={highlight.label} className="space-y-1">
                  <h3 className="text-base font-semibold text-[#181816] font-sans">
                    {highlight.label}
                  </h3>
                  <p className="text-sm text-[#5C5A54] leading-relaxed">{highlight.detail}</p>
                </div>
              ))}
            </div>

            {(onMenuClick || onReserveClick) && (
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {onMenuClick && (
                  <button
                    type="button"
                    onClick={onMenuClick}
                    className="px-5 py-2.5 text-sm font-medium text-[#181816] bg-white border border-[#D8D4CA] hover:bg-[#EFEDE6] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Browse Full Menu
                  </button>
                )}
                {onReserveClick && (
                  <button
                    type="button"
                    onClick={onReserveClick}
                    className="px-5 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#133024] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Book a Table
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
