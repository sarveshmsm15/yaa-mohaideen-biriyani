import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  Plus,
  Minus,
  Search,
  Sparkles,
  Flame,
  QrCode,
  ShoppingBag,
  MapPin,
  Phone,
  Clock,
  Instagram,
  Facebook,
  Leaf,
  X,
} from 'lucide-react';
import {
  BRAND,
  IMG,
  MENU_CATEGORIES,
  MENU_ITEMS,
  MenuItem,
  PROMO_SLIDES,
  SPLIT_STORIES,
} from './data/menuData';
import { SplitHeading } from './components/SplitHeading';
import { Header } from './components/Header';
import { Dish3DModal } from './components/Dish3DModal';
import { CartDrawer, CartEntry } from './components/CartDrawer';

export function App() {
  // QR Table & Phone State (auto-reads ?table=XX from QR scan URL)
  const [tableNumber, setTableNumber] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('table') || '07';
  });
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [tableModalOpen, setTableModalOpen] = useState(false);

  // Cart State
  const [cart, setCart] = useState<Record<string, CartEntry>>({});
  const [cartOpen, setCartOpen] = useState(false);

  // 3D Dish Modal State
  const [active3DDish, setActive3DDish] = useState<MenuItem | null>(null);

  // Menu Filters
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);

  // Carousel State
  const [promoIndex, setPromoIndex] = useState(0);

  // Newsletter State
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);

  // Custom "Read" Cursor State for Split-Screen Cards
  const [readCursorActive, setReadCursorActive] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: -100, y: -100 });

  // Sticky Horizontal Scroll Ref
  const stickyTrackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stickyTrackRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (window.innerWidth < 1024) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) return;
      const atStart = el.scrollLeft <= 0 && e.deltaY < 0;
      const atEnd = el.scrollLeft >= maxScroll - 2 && e.deltaY > 0;
      if (!atStart && !atEnd) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  // Auto-advance promo carousel
  useEffect(() => {
    const timer = setInterval(() => {
      setPromoIndex((i) => (i + 1) % PROMO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const addToCart = (item: MenuItem) => {
    setCart((prev) => ({
      ...prev,
      [item.id]: {
        item,
        quantity: (prev[item.id]?.quantity || 0) + 1,
      },
    }));
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => {
      const existing = prev[itemId];
      if (!existing) return prev;
      if (existing.quantity <= 1) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return {
        ...prev,
        [itemId]: { ...existing, quantity: existing.quantity - 1 },
      };
    });
  };

  const clearCart = () => setCart({});

  const cartCount = useMemo(
    () => Object.values(cart).reduce((sum, e) => sum + e.quantity, 0),
    [cart]
  );

  const cartTotal = useMemo(
    () => Object.values(cart).reduce((sum, e) => sum + e.item.price * e.quantity, 0),
    [cart]
  );

  const filteredMenu = useMemo(() => {
    return MENU_ITEMS.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (vegOnly && !item.isVeg) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedCategory, vegOnly, searchQuery]);

  const jumpToCategory = (cat: string) => {
    setSelectedCategory(cat);
    const el = document.getElementById('menu-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div
      id="top"
      className="min-h-screen bg-white text-[#002C1F] selection:bg-[#D5EDC4] selection:text-[#002C1F]"
      onMouseMove={(e) => {
        if (readCursorActive) setCursorPos({ x: e.clientX, y: e.clientY });
      }}
    >
      {/* Custom "Read" Cursor for 50/50 Split Cards */}
      <div
        className={`bb-read-cursor hidden lg:flex ${readCursorActive ? 'active' : ''}`}
        style={{ left: cursorPos.x, top: cursorPos.y }}
      >
        Read
      </div>

      {/* SECTION 1: HEADER */}
      <Header
        tableNumber={tableNumber}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenTableModal={() => setTableModalOpen(true)}
      />

      {/* SECTION 2: HERO CARD (Banana Blossom Rounded #F4F4F4 Card + Giant #C2E0AC Display + Overlapping Dish) */}
      <section className="px-3 sm:px-6 md:px-10 pt-3 md:pt-5">
        <div className="max-w-[1650px] mx-auto relative bg-[#F4F4F4] rounded-[24px] md:rounded-[34px] px-4 sm:px-10 pt-10 sm:pt-14 pb-24 sm:pb-32 overflow-visible text-center">
          {/* Top-Right Hand-Drawn White Squiggle SVG */}
          <svg
            className="absolute top-4 right-4 w-36 sm:w-56 md:w-72 opacity-90 pointer-events-none"
            viewBox="0 0 260 160"
            fill="none"
          >
            <path
              d="M15 30C65 5 110 70 145 40C180 10 215 65 245 35M35 95C85 65 130 130 180 85C210 58 235 100 250 120"
              stroke="#FFFFFF"
              strokeWidth="18"
              strokeLinecap="round"
            />
          </svg>

          {/* QR Status Pill */}
          <div className="relative z-10 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-[#CEE0B9] text-xs sm:text-sm font-bold text-[#002C1F] mb-4 shadow-sm">
            <QrCode size={14} className="text-[#64AD5A]" />
            <span>QR 3D Menu · Table #{tableNumber} · Vellore</span>
          </div>

          {/* Giant #C2E0AC WELCOME */}
          <SplitHeading
            as="h1"
            lines={['WELCOME']}
            className="relative z-10 text-[#C2E0AC] text-[20vw] sm:text-[135px] md:text-[180px] lg:text-[230px] leading-[0.85] select-none"
          />

          {/* Centered Overlapping Cut-Out Dum Biriyani Bowl + Floating Spices */}
          <div className="relative z-20 max-w-[270px] sm:max-w-[400px] md:max-w-[460px] mx-auto mt-4 sm:-mt-8 md:-mt-12 -mb-32 sm:-mb-44">
            {/* Floating Mint / Leaf Top-Left */}
            <div className="bb-float-1 absolute -top-4 -left-6 sm:-left-12 w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-[#D5EDC4] border-4 border-white shadow-lg flex items-center justify-center text-[#002C1F]">
              <Leaf size={28} className="text-[#64AD5A]" />
            </div>

            {/* Floating 3D Rotate Badge Top-Right */}
            <button
              onClick={() => setActive3DDish(MENU_ITEMS[0])}
              className="bb-float-2 absolute -top-2 -right-4 sm:-right-10 z-30 px-3.5 py-2 rounded-full bg-[#002C1F] text-white text-xs sm:text-sm font-bold shadow-xl flex items-center gap-1.5 hover:bg-[#64AD5A] transition-colors cursor-pointer"
            >
              <Sparkles size={14} className="text-[#EFE597]" />
              <span>3D View</span>
            </button>

            {/* Main Studio Handi Cut-out */}
            <div
              onClick={() => setActive3DDish(MENU_ITEMS[0])}
              className="relative rounded-full p-2.5 sm:p-3.5 bg-white shadow-[0_32px_64px_rgba(0,44,31,0.22)] cursor-pointer group"
            >
              <img
                src={IMG.muttonBriyani}
                alt="Yaa Mohaideen Mutton Dum Biriyani"
                className="w-full aspect-square object-cover rounded-full group-hover:scale-[1.03] transition-transform duration-500"
              />
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-[#002C1F]/90 text-white text-xs font-bold whitespace-nowrap shadow-md">
                Mutton Dum Biriyani · ₹335
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: BRAND TAGLINE BLOCK (Spaced for overlapping Hero Bowl) */}
      <section className="pt-28 sm:pt-36 pb-12 px-4 text-center">
        <div className="max-w-3xl mx-auto space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#002C1F] mx-auto flex items-center justify-center overflow-hidden border-2 border-[#64AD5A]">
            <img src={BRAND.logoUrl} alt="YMB" className="w-9 h-9 object-contain" />
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold text-[#64AD5A] tracking-tight m-0">
            Yaa Mohaideen
          </h2>
          <p className="text-3xl sm:text-5xl font-bold text-[#002C1F] tracking-tight m-0">
            {BRAND.tagline}
          </p>
          <p className="text-base sm:text-lg text-[#002C1F]/70 max-w-xl mx-auto pt-1">
            {BRAND.subTagline}. Scan your table QR, inspect dishes in 360° 3D & order straight to your table.
          </p>
          <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
            <a href="#menu-section" className="bb-pill-btn bb-pill-dark">
              Explore 3D Menu <ChevronRight size={16} />
            </a>
            <button
              onClick={() => setTableModalOpen(true)}
              className="bb-pill-btn bb-pill-sage"
            >
              <QrCode size={16} /> Table #{tableNumber}
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 4: FULL-BLEED ROUNDED ABOUT BANNER */}
      <section id="story-section" className="px-3 sm:px-6 md:px-10 py-6">
        <div className="max-w-[1650px] mx-auto relative rounded-[24px] md:rounded-[34px] overflow-hidden min-h-[420px] sm:min-h-[520px] flex items-center justify-center text-center text-white">
          <img
            src={BRAND.heroBannerUrl}
            alt="Yaa Mohaideen Firewood Kitchen"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#002C1F]/90 via-[#002C1F]/65 to-[#002C1F]/45" />

          <div className="relative z-10 max-w-3xl px-6 py-14 space-y-5">
            <span className="inline-block px-4 py-1.5 rounded-full bg-[#D5EDC4] text-[#002C1F] text-xs font-extrabold uppercase tracking-widest">
              Chennai Heritage · Now in Vellore
            </span>
            <h3 className="text-3xl sm:text-5xl md:text-6xl font-bold leading-tight m-0">
              Hi! We’re Yaa Mohaideen Biriyani.
            </h3>
            <p className="text-base sm:text-xl text-white/90 font-medium leading-relaxed">
              Slow-cooked over crackling tamarind firewood in rich aged Basmati rice—served with
              boiled egg, cooling raitha, tangy brinjal curry & our iconic ghee Bread Halwa.
            </p>
            <div className="pt-2">
              <a href="#menu-section" className="bb-pill-btn bb-pill-light">
                Taste the Heritage <ChevronRight size={16} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: STICKY HORIZONTAL-SCROLL MENU SHOWCASE */}
      <section className="py-12 md:py-20 px-4 sm:px-6 md:px-10">
        <div className="max-w-[1650px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <SplitHeading
              as="h2"
              lines={['OUR MENU']}
              className="text-[64px] sm:text-[96px] md:text-[120px] text-[#002C1F]"
            />
            <a href="#menu-section" className="bb-pill-btn bb-pill-dark self-start sm:self-auto">
              See full menu <ChevronRight size={16} />
            </a>
          </div>

          {/* Horizontal Scroll Track (Wheel-to-Horizontal on Desktop, Smooth Swipe on Mobile) */}
          <div
            ref={stickyTrackRef}
            className="flex gap-5 overflow-x-auto no-scrollbar pb-4 snap-x snap-mandatory"
          >
            {[
              {
                title: 'Firewood Dum Biriyani',
                subtitle: 'Mutton, Chicken, 65 & Tikka Dum',
                priceFrom: 'From ₹189',
                image: IMG.chickenBriyani,
                bg: 'bg-[#D5EDC4]',
                cat: 'Biriyani',
              },
              {
                title: 'Chicken & Seafood Starters',
                subtitle: 'Vanjaram Roast, Moru Moru Prawns & 65',
                priceFrom: 'From ₹260',
                image: IMG.eralTawa,
                bg: 'bg-[#EFE597]',
                cat: 'Seafood Starters',
              },
              {
                title: 'Charcoal & Tandoori',
                subtitle: 'Al Faham, Pepper BBQ & Clay-Pot Grill',
                priceFrom: 'From ₹190',
                image: IMG.alFaham,
                bg: 'bg-[#F4F4F4]',
                cat: 'Roastery & Tandoori',
              },
              {
                title: 'Buckets & Party Packs',
                subtitle: 'XL, XXL & 20-Person Catering Packs',
                priceFrom: 'From ₹399',
                image: IMG.chickenCombo,
                bg: 'bg-[#CEE0B9]',
                cat: 'Buckets & Combos',
              },
            ].map((card) => (
              <div
                key={card.title}
                onClick={() => jumpToCategory(card.cat)}
                className={`snap-start shrink-0 w-[82vw] sm:w-[380px] md:w-[440px] ${card.bg} rounded-[28px] p-6 sm:p-8 flex flex-col justify-between cursor-pointer bb-3d-card`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 rounded-full bg-white text-[#002C1F] text-xs font-extrabold uppercase tracking-wider">
                    {card.priceFrom}
                  </span>
                  <span className="w-10 h-10 rounded-full bg-[#002C1F] text-white flex items-center justify-center">
                    <ChevronRight size={18} />
                  </span>
                </div>

                <div className="my-4 flex justify-center">
                  <img
                    src={card.image}
                    alt={card.title}
                    className="w-48 h-48 sm:w-56 sm:h-56 rounded-full object-cover border-4 border-white shadow-xl"
                  />
                </div>

                <div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-[#002C1F] m-0">
                    {card.title}
                  </h3>
                  <p className="text-sm font-medium text-[#002C1F]/75 mt-1 mb-0">
                    {card.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE 3D QR DIGITAL MENU & TABLE ORDERING SECTION */}
      <section id="menu-section" className="py-10 md:py-16 px-4 sm:px-6 md:px-10 bg-[#F4F4F4]">
        <div className="max-w-[1650px] mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#D5EDC4] text-[#002C1F] text-xs font-extrabold uppercase tracking-widest mb-2">
                <Sparkles size={13} className="text-[#64AD5A]" /> Interactive 3D QR Menu
              </span>
              <h2 className="bb-display text-5xl sm:text-7xl text-[#002C1F]">
                TAP ANY DISH FOR 3D
              </h2>
            </div>

            {/* Search & Veg Filter */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:w-64">
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#002C1F]/50"
                />
                <input
                  type="text"
                  placeholder="Search biriyani, prawns, 65..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-[#002C1F]/15 text-sm font-semibold text-[#002C1F] focus:outline-none focus:border-[#64AD5A]"
                />
              </div>

              <button
                onClick={() => setVegOnly((v) => !v)}
                className={`px-4 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider border transition-colors cursor-pointer flex items-center gap-1.5 ${
                  vegOnly
                    ? 'bg-[#64AD5A] text-white border-[#64AD5A]'
                    : 'bg-white text-[#002C1F] border-[#002C1F]/15'
                }`}
              >
                <Leaf size={14} /> Veg Only
              </button>
            </div>
          </div>

          {/* Horizontal Scrollable Category Tabs */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-4 mb-4">
            {MENU_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#002C1F] text-white shadow-md'
                    : 'bg-white text-[#002C1F] hover:bg-[#D5EDC4]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Menu Grid (Mobile-First 1-col / Tablet 2-col / Desktop 3-col) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredMenu.map((item) => {
              const qty = cart[item.id]?.quantity || 0;
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-[24px] p-4 sm:p-5 flex flex-col justify-between border border-[#002C1F]/5 bb-3d-card"
                >
                  <div className="flex gap-4">
                    {/* Dish Image + 3D Trigger */}
                    <div
                      onClick={() => setActive3DDish(item)}
                      className="relative w-28 h-28 sm:w-32 sm:h-32 shrink-0 rounded-2xl overflow-hidden cursor-pointer group bg-[#F0FFE5]"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-full bg-[#002C1F]/90 text-[#EFE597] text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1">
                        <Sparkles size={10} /> 3D
                      </span>
                    </div>

                    {/* Dish Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span
                          className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center shrink-0 ${
                            item.isVeg ? 'border-[#64AD5A]' : 'border-[#b91c1c]'
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              item.isVeg ? 'bg-[#64AD5A]' : 'bg-[#b91c1c]'
                            }`}
                          />
                        </span>
                        {item.isBestseller && (
                          <span className="px-2 py-0.5 rounded-full bg-[#EFE597] text-[#002C1F] text-[10px] font-extrabold uppercase">
                            Bestseller
                          </span>
                        )}
                        {item.spiceLevel && (
                          <span className="inline-flex items-center">
                            {Array.from({ length: item.spiceLevel }).map((_, i) => (
                              <Flame
                                key={i}
                                size={11}
                                className="text-amber-600 fill-amber-500"
                              />
                            ))}
                          </span>
                        )}
                      </div>

                      <h3
                        onClick={() => setActive3DDish(item)}
                        className="text-lg font-bold text-[#002C1F] leading-snug m-0 cursor-pointer hover:text-[#64AD5A] transition-colors"
                      >
                        {item.name}
                      </h3>

                      <div className="text-xl font-extrabold text-[#002C1F] mt-1">
                        ₹{item.price}
                      </div>

                      <p className="text-xs text-[#002C1F]/70 line-clamp-2 mt-1 mb-0 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  {/* Card Footer: 3D Inspect + Add to Cart */}
                  <div className="flex items-center justify-between gap-2.5 mt-4 pt-3 border-t border-[#002C1F]/10">
                    <button
                      onClick={() => setActive3DDish(item)}
                      className="px-3.5 py-2 rounded-full bg-[#F0FFE5] text-[#002C1F] text-xs font-bold hover:bg-[#D5EDC4] transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <Sparkles size={13} className="text-[#64AD5A]" /> Rotate 3D
                    </button>

                    {qty === 0 ? (
                      <button
                        onClick={() => addToCart(item)}
                        className="px-5 py-2 rounded-full bg-[#002C1F] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#64AD5A] transition-colors cursor-pointer flex items-center gap-1"
                      >
                        <Plus size={14} /> Add
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 bg-[#D5EDC4] rounded-full px-2.5 py-1">
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="w-7 h-7 rounded-full bg-[#002C1F] text-white flex items-center justify-center cursor-pointer"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="text-sm font-extrabold min-w-[18px] text-center">
                          {qty}
                        </span>
                        <button
                          onClick={() => addToCart(item)}
                          className="w-7 h-7 rounded-full bg-[#002C1F] text-white flex items-center justify-center cursor-pointer"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 6: FULL-BLEED LIFESTYLE CTA ("ORDER NOW" + White Dashed Loop SVG) */}
      <section className="relative min-h-[460px] sm:min-h-[560px] flex items-center justify-center text-center text-white overflow-hidden">
        <img
          src={BRAND.heroSlideUrl}
          alt="Order Fresh Firewood Biriyani"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[#002C1F]/65" />

        {/* Animated White Dashed Loop SVG */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none opacity-75"
          viewBox="0 0 1200 500"
          fill="none"
        >
          <path
            className="bb-svg-loop"
            d="M-60 360 C 180 120, 420 460, 650 220 C 860 10, 1020 380, 1280 140"
            stroke="#FFFFFF"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>

        <div className="relative z-10 max-w-3xl px-6 space-y-4">
          <SplitHeading
            as="h2"
            lines={['ORDER NOW']}
            className="text-[68px] sm:text-[108px] md:text-[128px] text-white"
          />
          <h3 className="text-2xl sm:text-4xl font-bold m-0">Order something fresh.</h3>
          <div className="pt-3">
            <button onClick={() => setCartOpen(true)} className="bb-pill-btn bb-pill-light">
              Open Table Tray <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 7: ROUNDED YELLOW BANNER ("CATERING & FAMILY PACKS") */}
      <section id="catering-section" className="px-3 sm:px-6 md:px-10 py-10 md:py-16">
        <div className="max-w-[1650px] mx-auto relative bg-[#EFE597] rounded-[24px] md:rounded-[34px] px-6 py-14 sm:py-20 text-center overflow-hidden">
          <svg
            className="absolute -bottom-8 -left-8 w-52 sm:w-80 opacity-80 pointer-events-none"
            viewBox="0 0 300 200"
            fill="none"
          >
            <path
              d="M20 160 C 80 60, 180 170, 260 40"
              stroke="#FFFFFF"
              strokeWidth="26"
              strokeLinecap="round"
            />
          </svg>

          <div className="relative z-10 max-w-3xl mx-auto space-y-4">
            <span className="inline-block px-4 py-1 rounded-full bg-white text-[#002C1F] text-xs font-extrabold uppercase tracking-widest">
              Weddings · Corporate · Campus Fests
            </span>
            <SplitHeading
              as="h2"
              lines={['PARTY PACKS', '& CATERING']}
              className="text-[52px] sm:text-[88px] md:text-[110px] text-[#002C1F]"
            />
            <p className="text-base sm:text-xl font-semibold text-[#002C1F]/85 max-w-2xl mx-auto">
              20-Person Chicken Pack (₹4,299) · 20-Person Mutton Pack (₹5,399) · Per-Kg Firewood
              Biriyani from ₹1,400/kg.
            </p>
            <div className="pt-2">
              <button
                onClick={() => jumpToCategory('Buckets & Combos')}
                className="bb-pill-btn bb-pill-dark"
              >
                View Party Packs <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8: 3x STACKED 50/50 SPLIT-SCREEN STORY CARDS (with Custom "Read" Cursor) */}
      <section className="w-full">
        {SPLIT_STORIES.map((story) => {
          const themeClasses =
            story.theme === 'dark'
              ? 'bg-[#002C1F] text-white'
              : story.theme === 'sage'
              ? 'bg-[#D5EDC4] text-[#002C1F]'
              : 'bg-[#EFE597] text-[#002C1F]';

          return (
            <div
              key={story.id}
              onMouseEnter={() => setReadCursorActive(true)}
              onMouseLeave={() => setReadCursorActive(false)}
              onClick={() => jumpToCategory('Biriyani')}
              className={`grid grid-cols-1 lg:grid-cols-2 min-h-[420px] lg:min-h-[500px] cursor-pointer ${themeClasses}`}
            >
              <div className="p-8 sm:p-14 lg:p-20 flex flex-col justify-center space-y-4">
                <span className="text-xs font-extrabold uppercase tracking-widest opacity-75">
                  {story.tag}
                </span>
                <h3 className="text-3xl sm:text-5xl font-bold leading-tight m-0">
                  {story.title}
                </h3>
                <p className="text-base sm:text-lg opacity-85 leading-relaxed max-w-xl">
                  {story.excerpt}
                </p>
                <div className="pt-2">
                  <span
                    className={`bb-pill-btn ${
                      story.theme === 'dark' ? 'bb-pill-light' : 'bb-pill-dark'
                    }`}
                  >
                    {story.cta} <ChevronRight size={16} />
                  </span>
                </div>
              </div>

              <div className="relative min-h-[300px] lg:min-h-full overflow-hidden">
                <img
                  src={story.image}
                  alt={story.title}
                  className="absolute inset-0 w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
            </div>
          );
        })}
      </section>

      {/* SECTION 9: 5-SLIDE DARK GREEN PROMO CAROUSEL */}
      <section className="relative bg-[#002C1F] text-white py-20 sm:py-28 px-6 overflow-hidden">
        {/* Bold #64AD5A Squiggle Accent */}
        <svg
          className="absolute top-6 left-6 w-44 sm:w-64 opacity-80 pointer-events-none"
          viewBox="0 0 240 160"
          fill="none"
        >
          <path
            d="M10 120 C 60 20, 120 140, 180 30"
            stroke="#64AD5A"
            strokeWidth="22"
            strokeLinecap="round"
          />
        </svg>

        {/* White Dashed Loop */}
        <svg
          className="absolute bottom-6 right-6 w-52 sm:w-80 opacity-60 pointer-events-none"
          viewBox="0 0 300 180"
          fill="none"
        >
          <path
            className="bb-svg-loop"
            d="M10 150 C 90 10, 190 170, 290 30"
            stroke="#FFFFFF"
            strokeWidth="3"
          />
        </svg>

        <div className="max-w-5xl mx-auto text-center relative z-10 space-y-5">
          <span className="inline-block px-4 py-1 rounded-full bg-[#64AD5A] text-white text-xs font-extrabold uppercase tracking-widest">
            {PROMO_SLIDES[promoIndex].tag}
          </span>

          <h2 className="bb-display text-[56px] sm:text-[96px] md:text-[120px] text-white">
            {PROMO_SLIDES[promoIndex].title}
          </h2>

          <p className="text-lg sm:text-2xl text-[#D5EDC4] max-w-2xl mx-auto font-medium">
            {PROMO_SLIDES[promoIndex].subtitle}
          </p>

          <div className="pt-3 flex items-center justify-center gap-4">
            <button
              onClick={() =>
                setPromoIndex((i) => (i - 1 + PROMO_SLIDES.length) % PROMO_SLIDES.length)
              }
              aria-label="Previous slide"
              className="w-11 h-11 rounded-full bg-white/10 hover:bg-[#64AD5A] text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              onClick={() => jumpToCategory(PROMO_SLIDES[promoIndex].categoryFilter)}
              className="bb-pill-btn bb-pill-light"
            >
              {PROMO_SLIDES[promoIndex].cta} <ChevronRight size={16} />
            </button>

            <button
              onClick={() => setPromoIndex((i) => (i + 1) % PROMO_SLIDES.length)}
              aria-label="Next slide"
              className="w-11 h-11 rounded-full bg-white/10 hover:bg-[#64AD5A] text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Dot Pagination */}
          <div className="flex items-center justify-center gap-2.5 pt-4">
            {PROMO_SLIDES.map((s, idx) => (
              <button
                key={s.title}
                onClick={() => setPromoIndex(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  idx === promoIndex ? 'w-8 bg-[#D5EDC4]' : 'w-2.5 bg-white/30'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 10: SOCIAL / INSTAGRAM FEED ("FOLLOW US") */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-4xl mx-auto text-center px-4 mb-10 space-y-4">
          <SplitHeading
            as="h2"
            lines={['FOLLOW US']}
            className="text-[60px] sm:text-[96px] md:text-[116px] text-[#002C1F]"
          />
          <div className="flex items-center justify-center gap-3">
            <a
              href={BRAND.socials.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="w-12 h-12 rounded-full bg-[#64AD5A] text-white flex items-center justify-center hover:bg-[#002C1F] transition-colors"
            >
              <Instagram size={20} />
            </a>
            <a
              href={BRAND.socials.facebook}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="w-12 h-12 rounded-full bg-[#64AD5A] text-white flex items-center justify-center hover:bg-[#002C1F] transition-colors"
            >
              <Facebook size={20} />
            </a>
          </div>
        </div>

        {/* 3-Column Edge-to-Edge Square Food Grid */}
        <div className="grid grid-cols-3 gap-1 sm:gap-2">
          {[
            IMG.muttonBriyani,
            IMG.chicken65,
            IMG.alFaham,
            IMG.chickenCombo,
            IMG.muttonNalli,
            IMG.eralTawa,
          ].map((src, i) => (
            <div key={i} className="aspect-square overflow-hidden bg-[#F4F4F4]">
              <img
                src={src}
                alt={`Yaa Mohaideen Dish ${i + 1}`}
                loading="lazy"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 11: FLOATING DISH SHOWCASE + "FIND A BRANCH NEAR YOU" */}
      <section id="branches-section" className="bg-[#CEE0B9] pt-16 pb-16 px-4 sm:px-6 md:px-10 relative overflow-hidden">
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none opacity-65"
          viewBox="0 0 1200 500"
          fill="none"
        >
          <path
            className="bb-svg-loop"
            d="M-40 140 C 240 420, 560 40, 820 320 C 980 460, 1120 120, 1260 220"
            stroke="#FFFFFF"
            strokeWidth="4"
          />
        </svg>

        <div className="max-w-5xl mx-auto relative z-10 text-center space-y-6">
          <div className="w-56 h-56 sm:w-72 sm:h-72 mx-auto rounded-full bg-white p-3 shadow-2xl bb-float-1">
            <img
              src={IMG.chicken65Briyani}
              alt="Chicken 65 Dum Biriyani"
              className="w-full h-full object-cover rounded-full"
            />
          </div>

          <p className="text-xl sm:text-2xl font-bold text-[#002C1F]">Still Hungry?</p>

          <div className="bg-[#D5EDC4] rounded-[28px] p-8 sm:p-12 shadow-lg border border-white/60 space-y-6">
            <SplitHeading
              as="h2"
              lines={['FIND A BRANCH', 'NEAR YOU']}
              className="text-[48px] sm:text-[84px] text-[#002C1F]"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
              {BRAND.branches.map((b) => (
                <div
                  key={b.name}
                  className="bg-white rounded-2xl p-5 space-y-2 border border-[#002C1F]/10"
                >
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#64AD5A]">
                    {b.rating}
                  </div>
                  <h3 className="text-xl font-bold text-[#002C1F] m-0">{b.name}</h3>
                  <p className="text-sm text-[#002C1F]/75 flex items-start gap-2 m-0">
                    <MapPin size={15} className="shrink-0 mt-0.5 text-[#64AD5A]" />
                    <span>{b.address}</span>
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-bold text-[#002C1F]">
                    <span className="inline-flex items-center gap-1">
                      <Clock size={13} className="text-[#64AD5A]" /> {b.hours}
                    </span>
                    <a
                      href={`tel:${b.phone.replace(/\s/g, '')}`}
                      className="inline-flex items-center gap-1 text-[#002C1F] no-underline hover:text-[#64AD5A]"
                    >
                      <Phone size={13} className="text-[#64AD5A]" /> {b.phone}
                    </a>
                  </div>
                  <a
                    href={b.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-[#002C1F] hover:text-[#64AD5A] pt-1"
                  >
                    Open in Google Maps <ChevronRight size={14} />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 12: DARK FOREST GREEN FOOTER (#002C1F) */}
      <footer className="bg-[#002C1F] text-white pt-16 pb-10 px-6 md:px-12">
        <div className="max-w-[1650px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-14 border-b border-white/15">
            {/* Left: Tagline + Split-Pill Subscribe Form */}
            <div className="lg:col-span-5 space-y-5">
              <h3 className="text-3xl sm:text-4xl font-bold m-0 text-white">
                {BRAND.tagline}
              </h3>
              <p className="text-sm sm:text-base text-[#D5EDC4]/80 max-w-md">
                Get Thursday Deal alerts, new seasonal dishes & Vellore party pack offers.
              </p>

              {newsletterDone ? (
                <div className="px-5 py-3.5 rounded-full bg-[#64AD5A] text-white text-sm font-bold inline-block">
                  Thank you! You’re on the Yaa Mohaideen VIP list.
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (newsletterEmail.trim()) setNewsletterDone(true);
                  }}
                  className="flex max-w-md rounded-[25px] overflow-hidden"
                >
                  <input
                    type="email"
                    required
                    placeholder="Enter your email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    className="flex-1 px-5 py-3.5 bg-white/[0.07] text-white placeholder:text-white/50 text-sm font-medium border-0 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-6 py-3.5 bg-white/[0.12] hover:bg-[#64AD5A] text-white text-sm font-bold transition-colors border-0 cursor-pointer"
                  >
                    Subscribe
                  </button>
                </form>
              )}
            </div>

            {/* Right: 2 Link Columns */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className="flex flex-col gap-3">
                <a href="#menu-section" className="bb-footer-large-link">
                  3D Digital Menu
                </a>
                <a href="#catering-section" className="bb-footer-large-link">
                  Catering & Party Packs
                </a>
                <a href="#story-section" className="bb-footer-large-link">
                  Firewood Heritage
                </a>
                <a href="#branches-section" className="bb-footer-large-link">
                  Vellore & Arapakkam
                </a>
              </div>

              <div className="flex flex-col gap-2.5 text-lg font-medium text-[#D5EDC4]">
                <button
                  onClick={() => setCartOpen(true)}
                  className="text-left bg-transparent border-0 p-0 text-[#D5EDC4] hover:text-white cursor-pointer text-lg font-medium"
                >
                  Table Order Tray
                </button>
                <button
                  onClick={() => setTableModalOpen(true)}
                  className="text-left bg-transparent border-0 p-0 text-[#D5EDC4] hover:text-white cursor-pointer text-lg font-medium"
                >
                  Switch Table Number
                </button>
                <a
                  href="tel:+917449119922"
                  className="text-[#D5EDC4] hover:text-white no-underline"
                >
                  +91 74491 19922
                </a>
                <a
                  href="mailto:g5foodsvlr@gmail.com"
                  className="text-[#D5EDC4] hover:text-white no-underline"
                >
                  g5foodsvlr@gmail.com
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#D5EDC4]/75">
            <div className="font-bold text-lg text-white tracking-tight">
              yaa mohaideen biriyani
            </div>

            <div className="flex items-center gap-3">
              <a
                href={BRAND.socials.instagram}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-[#64AD5A] text-white flex items-center justify-center hover:bg-white hover:text-[#002C1F] transition-colors"
              >
                <Instagram size={16} />
              </a>
              <a
                href={BRAND.socials.facebook}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-[#64AD5A] text-white flex items-center justify-center hover:bg-white hover:text-[#002C1F] transition-colors"
              >
                <Facebook size={16} />
              </a>
            </div>

            <div>© {new Date().getFullYear()} Yaa Mohaideen Biriyani · IFC Unit of G5 Foods</div>
          </div>
        </div>
      </footer>

      {/* STICKY MOBILE / DESKTOP BOTTOM CART BAR */}
      {cartCount > 0 && !cartOpen && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-lg">
          <button
            onClick={() => setCartOpen(true)}
            className="w-full px-5 py-3.5 rounded-full bg-[#002C1F] text-white shadow-[0_18px_40px_rgba(0,44,31,0.35)] border-2 border-[#64AD5A] flex items-center justify-between cursor-pointer hover:bg-[#64AD5A] transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-[#EFE597] text-[#002C1F] text-xs font-extrabold flex items-center justify-center">
                {cartCount}
              </span>
              <div className="text-left">
                <div className="text-sm font-bold leading-tight">
                  Table #{tableNumber || '—'} · ₹{cartTotal}
                </div>
                <div className="text-[11px] text-[#D5EDC4]">Tap to enter phone & place order</div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider">
              <ShoppingBag size={15} /> View Tray <ChevronRight size={15} />
            </span>
          </button>
        </div>
      )}

      {/* TABLE NUMBER & PHONE QUICK MODAL (QR Entry) */}
      {tableModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#002C1F]/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setTableModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-[28px] p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <QrCode size={20} className="text-[#64AD5A]" />
                <h3 className="text-xl font-bold m-0 text-[#002C1F]">Select Your Table</h3>
              </div>
              <button
                onClick={() => setTableModalOpen(false)}
                className="w-9 h-9 rounded-full bg-[#F4F4F4] flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: 15 }, (_, i) => String(i + 1).padStart(2, '0')).map((num) => (
                <button
                  key={num}
                  onClick={() => setTableNumber(num)}
                  className={`py-2.5 rounded-xl text-sm font-extrabold cursor-pointer transition-colors ${
                    tableNumber === num
                      ? 'bg-[#002C1F] text-white'
                      : 'bg-[#F0FFE5] text-[#002C1F] hover:bg-[#D5EDC4]'
                  }`}
                >
                  #{num}
                </button>
              ))}
            </div>

            <div>
              <label className="text-xs font-extrabold uppercase tracking-wider text-[#002C1F]/70 block mb-1.5">
                Your Mobile Number
              </label>
              <input
                type="tel"
                placeholder="+91 98765 43210"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#F4F4F4] border border-[#002C1F]/15 text-sm font-bold focus:outline-none focus:border-[#64AD5A]"
              />
            </div>

            <button
              onClick={() => setTableModalOpen(false)}
              className="w-full bb-pill-btn bb-pill-dark justify-center"
            >
              Confirm Table #{tableNumber}
            </button>
          </div>
        </div>
      )}

      {/* 3D DISH VIEWER MODAL */}
      <Dish3DModal
        dish={active3DDish}
        quantity={active3DDish ? cart[active3DDish.id]?.quantity || 0 : 0}
        onClose={() => setActive3DDish(null)}
        onAdd={addToCart}
        onRemove={removeFromCart}
      />

      {/* CART & TABLE ORDER DRAWER */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        tableNumber={tableNumber}
        setTableNumber={setTableNumber}
        phoneNumber={phoneNumber}
        setPhoneNumber={setPhoneNumber}
        onAdd={addToCart}
        onRemove={removeFromCart}
        onClear={clearCart}
      />
    </div>
  );
}

export default App;
