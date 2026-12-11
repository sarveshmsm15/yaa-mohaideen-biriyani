import React, { useState } from 'react';
import { Menu, X, ShoppingBag, QrCode, Phone, MapPin } from 'lucide-react';
import { BRAND } from '../data/menuData';

interface HeaderProps {
  tableNumber: string;
  cartCount: number;
  onOpenCart: () => void;
  onOpenTableModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  tableNumber,
  cartCount,
  onOpenCart,
  onOpenTableModal,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const scrollTo = (id: string) => {
    setDrawerOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-[76px] md:h-[94px] bg-white/95 backdrop-blur-md border-b border-[#002C1F]/5 transition-all">
        <div className="max-w-[1650px] mx-auto h-full px-4 md:px-10 flex items-center justify-between">
          {/* Left: QR Table Pill (Mobile-first quick indicator) */}
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenTableModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#D5EDC4] text-[#002C1F] text-xs md:text-sm font-bold hover:bg-[#64AD5A] hover:text-white transition-colors cursor-pointer"
            >
              <QrCode size={15} />
              <span>{tableNumber ? `Table #${tableNumber}` : 'Select Table'}</span>
            </button>
          </div>

          {/* Center: Brand Emblem (Banana Blossom centered-logo-between-menu-alt) */}
          <a
            href="#top"
            className="flex items-center gap-2.5 no-underline group"
            aria-label={BRAND.name}
          >
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-[#002C1F] flex items-center justify-center overflow-hidden border-2 border-[#64AD5A] shadow-sm group-hover:scale-105 transition-transform">
              <img
                src={BRAND.logoUrl}
                alt={BRAND.name}
                className="w-8 h-8 md:w-10 md:h-10 object-contain"
              />
            </div>
            <span className="hidden sm:inline font-bold text-[#002C1F] text-lg md:text-xl tracking-tight">
              Yaa Mohaideen
            </span>
          </a>

          {/* Right: Desktop Nav Links + Cart + Green Circular Hamburger */}
          <div className="flex items-center gap-4 md:gap-7">
            <nav className="hidden lg:flex items-center gap-7">
              <a href="#menu-section" className="bb-nav-link">
                Our Menu
              </a>
              <a href="#catering-section" className="bb-nav-link">
                Catering
              </a>
              <a href="#story-section" className="bb-nav-link">
                Heritage
              </a>
            </nav>

            <button
              onClick={onOpenCart}
              aria-label="Open Order Cart"
              className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#002C1F] text-white text-sm font-bold hover:bg-[#64AD5A] transition-colors cursor-pointer"
            >
              <ShoppingBag size={16} />
              <span className="hidden sm:inline">Order</span>
              {cartCount > 0 && (
                <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#EFE597] text-[#002C1F] text-xs font-extrabold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Banana Blossom Signature Green Circular Hamburger */}
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label="Open Navigation Drawer"
              className="w-11 h-11 md:w-12 md:h-12 rounded-full bg-[#64AD5A] text-white flex items-center justify-center hover:bg-[#002C1F] transition-colors shadow-md cursor-pointer"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Slide-out Right Material Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#002C1F]/60 backdrop-blur-sm flex justify-end"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-[#002C1F] text-white h-full p-7 flex flex-col justify-between shadow-2xl animate-in slide-in-from-right duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between mb-10">
                <span className="text-[#D5EDC4] font-bold text-sm uppercase tracking-widest">
                  Yaa Mohaideen · Vellore
                </span>
                <button
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close Menu"
                  className="w-10 h-10 rounded-full bg-[#64AD5A] text-white flex items-center justify-center cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex flex-col gap-5">
                {[
                  { label: '3D Digital Menu', id: 'menu-section' },
                  { label: 'Signature Buckets', id: 'showcase-section' },
                  { label: 'Firewood Heritage', id: 'story-section' },
                  { label: 'Catering & Events', id: 'catering-section' },
                  { label: 'Find Our Branches', id: 'branches-section' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => scrollTo(item.id)}
                    className="text-left text-3xl font-bold text-[#D5EDC4] hover:text-white transition-colors cursor-pointer bg-transparent border-0 p-0"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-white/15 pt-6 space-y-3 text-sm text-[#D5EDC4]/90">
              <div className="flex items-start gap-2.5">
                <MapPin size={16} className="shrink-0 mt-1 text-[#64AD5A]" />
                <span>1, Service Road, Green Circle, Vellore 632004</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone size={16} className="shrink-0 text-[#64AD5A]" />
                <a href="tel:+917449119922" className="text-white font-bold no-underline">
                  +91 74491 19922
                </a>
              </div>
              <button
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenTableModal();
                }}
                className="w-full mt-3 bb-pill-btn bb-pill-sage justify-center"
              >
                <QrCode size={16} /> Change Table #{tableNumber || '—'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
