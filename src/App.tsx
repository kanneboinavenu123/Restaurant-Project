import { ArrowRight } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AdminSection } from './components/AdminSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { MenuSection } from './components/MenuSection';
import { Navbar, type AppView } from './components/Navbar';
import { ResilientImage } from './components/ResilientImage';
import { INITIAL_MENU_ITEMS } from './shared/menuData';
import type { MenuCategory, MenuItem } from './shared/types';
import { formatCurrency } from './shared/validation';

const FEATURED_CATEGORY_CARDS: {
  category: MenuCategory;
  image: string;
  alt: string;
}[] = [
  {
    category: 'Starters',
    image: '/src/assets/images/dish_starters_showcase_1796795512392.jpg',
    alt: 'Charred heirloom cauliflower with whipped tahini and sourdough crostini',
  },
  {
    category: 'Main Course',
    image: '/src/assets/images/dish_mains_showcase_1796795511493.jpg',
    alt: 'Pan-seared Atlantic salmon and wood-roasted heritage chicken',
  },
  {
    category: 'Beverages',
    image: '/src/assets/images/dish_beverages_showcase_1796795513123.jpg',
    alt: 'Botanical craft spritzes on a honed dark stone bar',
  },
];

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState<string | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const fetchMenu = useCallback(async () => {
    setMenuLoading(true);
    setMenuError(null);
    try {
      const response = await fetch('/api/menu');
      if (!response.ok) {
        throw new Error('Failed to load menu');
      }
      const data = (await response.json()) as { items?: MenuItem[] };
      if (Array.isArray(data.items) && data.items.length > 0) {
        setMenuItems(data.items);
      }
    } catch {
      setMenuError('Unable to reach the kitchen menu service right now.');
    } finally {
      setMenuLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchMenu();
  }, [fetchMenu]);

  const handleNavigate = useCallback((view: AppView, scrollTarget?: string) => {
    setActiveView(view);
    requestAnimationFrame(() => {
      if (scrollTarget) {
        const el = document.getElementById(scrollTarget);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }, []);

  const featuredByCategory = FEATURED_CATEGORY_CARDS.map((card) => ({
    ...card,
    dishes: menuItems.filter((item) => item.category === card.category).slice(0, 2),
  }));

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#181816]">
      <Navbar activeView={activeView} onNavigate={handleNavigate} />

      <main className="flex-1">
        {activeView === 'home' && (
          <>
            <HeroSection onNavigate={handleNavigate} />

            {/* Curated Menu Preview (3-column showcase) */}
            <section
              aria-labelledby="featured-menu-heading"
              className="py-12 sm:py-16 lg:py-20 border-b border-[#E4E1D8]"
            >
              <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                  <div className="space-y-2 max-w-xl">
                    <p className="text-xs font-medium tracking-wide text-[#5C5A54]">
                      From the Kitchen &amp; Bar
                    </p>
                    <h2
                      id="featured-menu-heading"
                      className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181816]"
                    >
                      Seasonal Highlights
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleNavigate('menu')}
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#1B4332] hover:text-[#133024] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    View Full Menu
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {featuredByCategory.map((group) => (
                    <div
                      key={group.category}
                      className="rounded-xl bg-white border border-[#E4E1D8] overflow-hidden flex flex-col"
                    >
                      <div className="aspect-4/3 bg-[#EFEDE6] border-b border-[#E4E1D8] overflow-hidden">
                        <ResilientImage
                          src={group.image}
                          alt={group.alt}
                          className="w-full h-full object-cover"
                          fallbackTitle={group.category}
                        />
                      </div>

                      <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                        <div className="space-y-4">
                          <h3 className="font-display text-xl font-semibold text-[#181816]">
                            {group.category}
                          </h3>
                          <ul className="space-y-3 divide-y divide-[#E4E1D8]">
                            {group.dishes.map((dish) => (
                              <li key={dish.id} className="pt-3 first:pt-0">
                                <div className="flex items-baseline justify-between gap-3">
                                  <span className="text-sm font-semibold text-[#181816]">
                                    {dish.name}
                                  </span>
                                  <span className="text-sm font-medium text-[#181816] tabular-nums shrink-0">
                                    {formatCurrency(dish.price)}
                                  </span>
                                </div>
                                <p className="mt-1 text-xs text-[#5C5A54] line-clamp-2">
                                  {dish.description}
                                </p>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleNavigate('menu')}
                          className="w-full py-2.5 px-4 text-xs font-medium text-[#181816] border border-[#D8D4CA] hover:bg-[#EFEDE6] rounded-md transition-colors cursor-pointer"
                        >
                          Explore {group.category}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* About Section */}
            <AboutSection
              onMenuClick={() => handleNavigate('menu')}
              onReserveClick={() => handleNavigate('contact', 'table-inquiry-form')}
            />
          </>
        )}

        {activeView === 'menu' && (
          <MenuSection
            items={menuItems}
            loading={menuLoading}
            error={menuError}
            onRetry={() => void fetchMenu()}
            onReserveClick={() => handleNavigate('contact', 'table-inquiry-form')}
          />
        )}

        {activeView === 'about' && (
          <AboutSection
            onMenuClick={() => handleNavigate('menu')}
            onReserveClick={() => handleNavigate('contact', 'table-inquiry-form')}
          />
        )}

        {activeView === 'contact' && <ContactSection />}

        {activeView === 'admin' && (
          <AdminSection token={adminToken} onTokenChange={setAdminToken} />
        )}
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
