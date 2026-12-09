import { RESTAURANT_INFO } from '../shared/menuData';
import type { AppView } from './Navbar';

interface FooterProps {
  onNavigate: (view: AppView, scrollTarget?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#E4E1D8] bg-[#F1EFE9] text-[#181816]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-3">
            <p className="font-display text-2xl font-semibold tracking-tight">
              {RESTAURANT_INFO.name}
            </p>
            <p className="text-sm text-[#5C5A54] leading-relaxed max-w-sm">
              {RESTAURANT_INFO.tagline}
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="font-semibold text-[#181816]">Visit Us</p>
            <address className="not-italic text-[#5C5A54] leading-relaxed">
              {RESTAURANT_INFO.addressLine1}
              <br />
              {RESTAURANT_INFO.addressLine2}
            </address>
            <p className="text-[#5C5A54] tabular-nums">{RESTAURANT_INFO.phone}</p>
          </div>

          <div className="md:col-span-2 space-y-2.5 text-sm">
            <p className="font-semibold text-[#181816]">Hours</p>
            <p className="text-[#5C5A54] leading-relaxed">
              Tue–Thu: 11:30 AM – 10:00 PM
              <br />
              Fri–Sat: 11:30 AM – 11:00 PM
              <br />
              Sun: 11:00 AM – 9:30 PM
              <br />
              Mon: Closed
            </p>
          </div>

          <div className="md:col-span-2 space-y-2.5 text-sm">
            <p className="font-semibold text-[#181816]">Explore</p>
            <ul className="space-y-1.5 text-[#5C5A54]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-[#181816] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('menu')}
                  className="hover:text-[#181816] transition-colors cursor-pointer"
                >
                  Menu
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#181816] transition-colors cursor-pointer"
                >
                  About
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#181816] transition-colors cursor-pointer"
                >
                  Contact &amp; Reserve
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="hover:text-[#181816] transition-colors cursor-pointer"
                >
                  Admin Inquiries
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#E4E1D8] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#5C5A54]">
          <p>© {new Date().getFullYear()} Urban Spoon Bistro. All rights reserved.</p>
          <p>{RESTAURANT_INFO.email}</p>
        </div>
      </div>
    </footer>
  );
}
