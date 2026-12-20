import { useShop } from "@/lib/storeContact";
import { useSelections } from "@/context/Selections";
import { Heart, Scale } from "lucide-react";
import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import {
  Search,
  ShoppingBag,
  User,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Sparkles,
  ArrowRight,
  Gem,
  LayoutDashboard
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSettings, Language, Currency } from "@/context/SettingsContext";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { getFirstAllowedAdminPath } from "@/lib/adminNav";

interface SubCategoryItem {
  name: string;
  href: string;
  badge?: string;
}

interface CategoryGroup {
  id: string;
  name: string;
  href: string;
  description: string;
  image: string;
  subcategories: SubCategoryItem[];
}

const SHOP_CATEGORIES: CategoryGroup[] = [
  {
    id: "sapphires",
    name: "Sapphires",
    href: "/gems?category=Sapphire",
    description: "World-famous Ceylon natural sapphires renowned for royal cornflower blue, peacock teal, and celestial brilliance.",
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=400",
    subcategories: [
      { name: "Blue Sapphires", href: "/gems?category=Sapphire&color=blue" },
      { name: "Green Sapphires", href: "/gems?category=Sapphire&color=green" },
      { name: "Teal Sapphires", href: "/gems?category=Sapphire&color=teal" },
      { name: "Yellow Sapphires", href: "/gems?category=Sapphire&color=yellow" },
      { name: "Pink Sapphires", href: "/gems?category=Sapphire&color=pink" },
      { name: "Padparadscha Sapphires", href: "/gems?category=Sapphire&color=padparadscha", badge: "Rare" },
      { name: "White Sapphires", href: "/gems?category=Sapphire&color=white" },
      { name: "Star Sapphires", href: "/gems?category=Sapphire&color=star" },
      { name: "All Sapphires", href: "/gems?category=Sapphire" },
    ]
  },
  {
    id: "rubies",
    name: "Rubies",
    href: "/gems?category=Ruby",
    description: "Untreated Ceylon and Burmese rubies glowing with vivid pigeon blood fluorescence and regal warmth.",
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=400",
    subcategories: [
      { name: "Pigeon Blood Rubies", href: "/gems?category=Ruby&search=Pigeon", badge: "Top Grade" },
      { name: "Star Rubies", href: "/gems?category=Ruby&search=Star" },
      { name: "Unheated Natural Rubies", href: "/gems?category=Ruby&search=Unheated" },
      { name: "All Rubies", href: "/gems?category=Ruby" },
    ]
  },
  {
    id: "emeralds",
    name: "Emeralds",
    href: "/gems?category=Emerald",
    description: "Mesmerizing natural emeralds with lush botanical green fire and timeless heirloom cuts.",
    image: "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&q=80&w=400",
    subcategories: [
      { name: "Colombian Emeralds", href: "/gems?category=Emerald&search=Colombian" },
      { name: "Zambian Emeralds", href: "/gems?category=Emerald&search=Zambian" },
      { name: "Emerald Cut Gems", href: "/gems?category=Emerald" },
      { name: "All Emeralds", href: "/gems?category=Emerald" },
    ]
  },
  {
    id: "spinel",
    name: "Spinel",
    href: "/gems?category=Spinel",
    description: "Exceptionally radiant natural spinel in electric pink, flame red, and cobalt blue hues.",
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=400",
    subcategories: [
      { name: "Hot Pink Spinel", href: "/gems?category=Spinel&search=Pink" },
      { name: "Red Spinel", href: "/gems?category=Spinel&search=Red" },
      { name: "Cobalt Blue Spinel", href: "/gems?category=Spinel&search=Cobalt", badge: "Rare" },
      { name: "All Spinel", href: "/gems?category=Spinel" },
    ]
  },
  {
    id: "rare-gems",
    name: "Rare & Collector Gems",
    href: "/gems",
    description: "Astonishing collector specimens including color-change alexandrite, honey cat's eye, and fine tourmalines.",
    image: "https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?auto=format&fit=crop&q=80&w=400",
    subcategories: [
      { name: "Alexandrite (Color Change)", href: "/gems?category=Alexandrite", badge: "Phenomenal" },
      { name: "Cat's Eye Chrysoberyl", href: "/gems?category=Cat's+Eye" },
      { name: "Tourmaline", href: "/gems?category=Tourmaline" },
      { name: "Moonstone", href: "/gems?category=Moonstone" },
      { name: "Garnet", href: "/gems?category=Garnet" },
      { name: "Browse All Collector Gems", href: "/gems" },
    ]
  },
  {
    id: "birthstones",
    name: "Birthstones",
    href: "/birthstones",
    description: "Discover traditional and modern birthstones by month, astrological significance, and timeless gifting.",
    image: "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&q=80&w=400",
    subcategories: [
      { name: "Explore Birthstones Guide", href: "/birthstones" },
      { name: "Sapphire (September)", href: "/gems?category=Sapphire" },
      { name: "Ruby (July)", href: "/gems?category=Ruby" },
      { name: "Emerald (May)", href: "/gems?category=Emerald" },
      { name: "Alexandrite (June)", href: "/gems?category=Alexandrite" },
    ]
  }
];

export function Navbar() {
  const shop = useShop();
  const { isAuthenticated, isStaff, isAdmin, permissions } = useAuth();
  const { wishlist, compare } = useSelections();
  const { itemCount } = useCart();
  const { language, setLanguage, currency, setCurrency, t } = useSettings();
  const [location, setLocation] = useLocation();
  const search = useSearch();
  const adminHomePath = getFirstAllowedAdminPath(isAdmin, permissions);

  const [searchQuery, setSearchQuery] = useState("");

  const [searchOpen, setSearchOpen] = useState(false);
  const searchToggle = useRef<HTMLButtonElement>(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const update = () => setCompact(window.scrollY > 56);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  // Mega-menu state
  const [shopOpen, setShopOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<CategoryGroup>(SHOP_CATEGORIES[0]);
  const shopMenuRef = useRef<HTMLDivElement>(null);
  const shopTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Mobile drawer states
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileShopExpanded, setMobileShopExpanded] = useState(false);
  const [mobileSelectedCategory, setMobileSelectedCategory] = useState<string | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/gems?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setSearchOpen(false);
    }
  };

  const handleMouseEnterShop = () => {
    if (shopTimeoutRef.current) clearTimeout(shopTimeoutRef.current);
    setSearchOpen(false);
    setShopOpen(true);
  };

  const handleMouseLeaveShop = () => {
    shopTimeoutRef.current = setTimeout(() => {
      setShopOpen(false);
    }, 200);
  };

  useEffect(() => {
    // Close dropdown on route or query-string change
    setShopOpen(false);
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [location, search]);

  return (
    <>
      <div className="bg-[#004b36] text-white">
        <div className="mx-auto flex max-w-[1536px] items-center justify-between px-4 lg:px-10 h-9">
          <Link href="/shipping" className="flex min-w-0 mr-3 items-center gap-2 text-xs tracking-wide hover:underline">
            <span aria-hidden="true" className="size-1.5 rotate-45 bg-[#d7b777]" />
            <span className="truncate">{shop.announcement}</span>
          </Link>
          <div className="flex items-center gap-3 text-xs">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="bg-[#004b36] text-white border-none cursor-pointer uppercase text-xs"
              aria-label="Language"
            >
              <option value="EN">EN</option>
              <option value="SI">SI</option>
              <option value="AR">AR</option>
              <option value="DE">DE</option>
              <option value="ZH">ZH</option>
            </select>
            <span className="text-white/20">|</span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as Currency)}
              className="bg-[#004b36] text-white border-none cursor-pointer uppercase text-xs font-semibold"
              aria-label="Currency"
            >
              <option value="USD">USD</option>
              <option value="LKR">LKR</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="AUD">AUD</option>
            </select>
          </div>
        </div>
      </div>

      {/* 2. Main Navigation Header */}
      <header onKeyDown={e => {
        if (e.key === "Escape") {
          if (searchOpen) searchToggle.current?.focus();
          setSearchOpen(false);
          setShopOpen(false);
        }
      }} className="sticky top-0 z-50 w-full bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-neutral-200 dark:border-slate-800 transition-colors">
        <div className={`mx-auto max-w-[1536px] px-2 sm:px-5 lg:px-10 flex items-center justify-between motion-safe:transition-[height] ${compact ? "h-14 lg:h-16" : "h-16 lg:h-20"}`}>
          
          {/* Left: Mobile Toggle & Brand Logo */}
          <div className="flex min-w-0 items-center gap-1 sm:gap-3">
            {/* Mobile Menu Button */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden text-foreground">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Toggle navigation menu</span>
                </Button>
              </SheetTrigger>

              <SheetContent side="left" className="w-[min(90vw,360px)] p-0 overflow-y-auto">
                <SheetTitle className="sr-only">Store navigation</SheetTitle>
                <div className="p-6 border-b border-border">
                  <Link href="/" onClick={() => setMobileMenuOpen(false)} className="inline-block">
                    <span className="font-serif text-2xl font-bold tracking-tight text-primary">{shop.name}</span>
                  </Link>
                </div>

                <nav className="p-6 space-y-4">
                  {/* Home */}
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block py-2 text-base font-medium transition-colors ${location === "/" ? "text-primary font-semibold" : "text-foreground hover:text-primary"}`}
                  >
                    {t("Home")}
                  </Link>

                  {/* Gemstones - Expandable Accordion */}
                  <div className="border-y border-border py-2">
                    <button
                      type="button"
                      onClick={() => setMobileShopExpanded(!mobileShopExpanded)}
                      className="w-full flex items-center justify-between py-2 text-base font-medium text-foreground hover:text-primary transition-colors"
                    >
                      <span>Gemstones</span>
                      <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${mobileShopExpanded ? "rotate-180" : ""}`} />
                    </button>

                    {mobileShopExpanded && (
                      <div className="pl-3 mt-2 space-y-2 border-l-2 border-primary/20">
                        <Link
                          href="/gems"
                          onClick={() => setMobileMenuOpen(false)}
                          className="block py-1.5 text-sm font-semibold text-primary"
                        >
                          → View All Gemstones
                        </Link>

                        {SHOP_CATEGORIES.map((cat) => {
                          const isCatSelected = mobileSelectedCategory === cat.id;
                          return (
                            <div key={cat.id} className="py-1">
                              <button
                                type="button"
                                onClick={() => setMobileSelectedCategory(isCatSelected ? null : cat.id)}
                                className="w-full flex items-center justify-between text-sm py-1 font-medium text-muted-foreground hover:text-foreground text-left"
                              >
                                <span>{cat.name}</span>
                                <ChevronRight className={`h-3.5 w-3.5 transition-transform ${isCatSelected ? "rotate-90 text-primary" : ""}`} />
                              </button>

                              {isCatSelected && (
                                <div className="pl-4 mt-1.5 space-y-2 bg-muted/40 p-2.5 rounded-lg">
                                  {cat.subcategories.map((sub) => (
                                    <Link
                                      key={sub.name}
                                      href={sub.href}
                                      onClick={() => setMobileMenuOpen(false)}
                                      className="block text-xs py-1 text-muted-foreground hover:text-primary transition-colors flex items-center justify-between"
                                    >
                                      <span>{sub.name}</span>
                                      {sub.badge && (
                                        <span className="text-[10px] bg-secondary/15 text-secondary px-1.5 py-0.5 rounded-full font-semibold">
                                          {sub.badge}
                                        </span>
                                      )}
                                    </Link>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <Link href="/educational" onClick={()=>setMobileMenuOpen(false)} className="block py-2 font-medium hover:text-primary">Educational</Link>
                  <Link
                    href="/about"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block py-2 text-base font-medium transition-colors ${location === "/about" ? "text-primary font-semibold" : "text-foreground hover:text-primary"}`}
                  >
                    {t("About Us")}
                  </Link>

                  {/* Blog */}
                  <Link
                    href="/blog"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block py-2 text-base font-medium transition-colors ${location === "/blog" ? "text-primary font-semibold" : "text-foreground hover:text-primary"}`}
                  >
                    {t("Blog")}
                  </Link>

                  {/* Contact Us */}
                  <Link
                    href="/contact"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block py-2 text-base font-medium transition-colors ${location === "/contact" ? "text-primary font-semibold" : "text-foreground hover:text-primary"}`}
                  >
                    {t("Contact Us")}
                  </Link>

                  {isStaff && (
                    <div className="pt-4 border-t border-border">
                      <Link
                        href={adminHomePath}
                        onClick={() => setMobileMenuOpen(false)}
                        className="py-2 text-sm font-semibold text-primary flex items-center gap-2"
                      >
                        {t("Admin Dashboard")} <ChevronRight className="h-4 w-4" />
                      </Link>
                    </div>
                  )}
                </nav>
              </SheetContent>
            </Sheet>

            <Link href="/" className="flex min-w-0 items-center gap-2 whitespace-nowrap text-primary">
              <svg aria-hidden="true" viewBox="0 0 36 42" fill="none" stroke="#a17b38" strokeWidth="1.35" className="hidden min-[390px]:block w-6 sm:w-8">
                <path d="M18 1 34 11V30L18 41 2 30V11Z M18 8 27 14V27L18 34 9 27V14Z M18 1V8M34 11 27 14M34 30 27 27M18 41V34M2 30 9 27M2 11 9 14"/>
                <path d="M18 8 22 21 18 34 14 21Z" fill="#004b36" stroke="none"/>
              </svg>
              <span id="sone-gems-brand-logo" className="truncate font-serif text-[21px] min-[360px]:text-[24px] sm:text-[32px] leading-none font-semibold tracking-tight">{shop.name}</span>
            </Link>
          </div>

          {/* Center: Desktop Navigation Links (Home, Shop, Birthstones, About Us, Blog, Contact Us) */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-9 whitespace-nowrap">
            {/* Home */}
            <Link
              href="/"
              className={`text-sm tracking-wide font-medium transition-all relative py-2 ${
                location === "/"
                  ? "text-primary font-semibold after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-px after:bg-secondary"
                  : "text-foreground/80 hover:text-primary"
              }`}
            >
              {t("Home")}
            </Link>

            {/* Shop (With Mega Menu Dropdown) */}
            <div
              className="py-2"
              onMouseEnter={handleMouseEnterShop}
              onMouseLeave={handleMouseLeaveShop}
              ref={shopMenuRef}
            >
              <button
                type="button"
                onClick={() => { setSearchOpen(false); setShopOpen(!shopOpen); }}
                className={`flex items-center gap-1.5 text-sm tracking-wide font-medium transition-all ${
                  location.startsWith("/gems") || shopOpen
                    ? "text-primary font-semibold"
                    : "text-foreground/80 hover:text-primary"
                }`}
                aria-expanded={shopOpen}
              >
                <span>Gemstones</span>
                <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${shopOpen ? "rotate-180" : ""}`} />
              </button>

              {/* Mega-menu panel */}
              {shopOpen && (
                <div
                  className="absolute left-0 right-0 top-full mx-auto w-full max-w-5xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 rounded-b-md shadow-lg p-6 z-50 animate-in fade-in slide-in-from-top-2 duration-200"
                  onMouseEnter={handleMouseEnterShop}
                  onMouseLeave={handleMouseLeaveShop}
                >
                  <div className="grid grid-cols-12 gap-8">
                    {/* Left Column: Categories List */}
                    <div className="col-span-4 border-r border-border pr-6 space-y-1">
                      <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-3 mb-2 flex items-center justify-between">
                        <span>Gem Categories</span>
                        <Gem className="h-3.5 w-3.5 text-primary" />
                      </div>

                      {SHOP_CATEGORIES.map((cat) => {
                        const isCurrent = activeCategory.id === cat.id;
                        return (
                          <Link
                            key={cat.id}
                            href={cat.href}
                            onClick={() => setShopOpen(false)}
                            onMouseEnter={() => setActiveCategory(cat)}
                            className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer transition-all ${
                              isCurrent
                                ? "bg-primary text-primary-foreground shadow-sm"
                                : "text-foreground/80 hover:bg-muted hover:text-foreground"
                            }`}
                          >
                            <span>{cat.name}</span>
                            <ChevronRight className={`h-4 w-4 ${isCurrent ? "text-primary-foreground" : "text-muted-foreground"}`} />
                          </Link>
                        );
                      })}

                      <div className="pt-3 mt-2 border-t border-border">
                        <Link
                          href="/gems"
                          onClick={() => setShopOpen(false)}
                          className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-primary hover:bg-primary/10 transition-colors"
                        >
                          <span>Explore All Gemstones</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>

                    {/* Middle Column: Subcategories for currently hovered Category */}
                    <div className="col-span-5 space-y-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-serif text-xl font-bold text-foreground">
                            {activeCategory.name}
                          </h3>
                          <Link
                            href={activeCategory.href}
                            onClick={() => setShopOpen(false)}
                            className="text-xs font-semibold text-primary hover:underline ml-auto"
                          >
                            View All →
                          </Link>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                          {activeCategory.description}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-2">
                        {activeCategory.subcategories.map((sub) => (
                          <Link
                            key={sub.name}
                            href={sub.href}
                            onClick={() => setShopOpen(false)}
                            className="p-2 rounded-lg hover:bg-muted text-sm text-foreground/80 hover:text-primary transition-all flex items-center justify-between group"
                          >
                            <span className="group-hover:translate-x-0.5 transition-transform">{sub.name}</span>
                            {sub.badge && (
                              <span className="text-[10px] bg-secondary/15 text-secondary px-2 py-0.5 rounded-full font-semibold">
                                {sub.badge}
                              </span>
                            )}
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Right Column: Featured Category Visual Card */}
                    <div className="col-span-3">
                      <div className="relative rounded-xl overflow-hidden aspect-[4/5] border border-border shadow-md group">
                        <img
                          src={activeCategory.image}
                          alt={activeCategory.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-4 text-white">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-secondary">
                            Curated Natural
                          </span>
                          <h4 className="font-serif text-lg font-bold">
                            {activeCategory.name}
                          </h4>
                          <Link
                            href={activeCategory.href}
                            onClick={() => setShopOpen(false)}
                            className="inline-flex items-center gap-1.5 text-xs text-white/90 hover:text-secondary mt-1 font-medium transition-colors"
                          >
                            Browse Collection <ArrowRight className="h-3 w-3" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Link href="/educational" className={`relative py-2 text-sm tracking-wide font-medium hover:text-primary ${location.startsWith("/educational") ? "text-primary font-semibold after:absolute after:bottom-0 after:inset-x-0 after:h-px after:bg-secondary" : "text-foreground/80"}`}>Educational</Link>
            <Link
              href="/about"
              className={`text-sm tracking-wide font-medium transition-all relative py-2 ${
                location === "/about"
                  ? "text-primary font-semibold after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-px after:bg-secondary"
                  : "text-foreground/80 hover:text-primary"
              }`}
            >
              {t("About Us")}
            </Link>

            {/* Blog */}
            <Link
              href="/blog"
              className={`text-sm tracking-wide font-medium transition-all relative py-2 ${
                location === "/blog"
                  ? "text-primary font-semibold after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-px after:bg-secondary"
                  : "text-foreground/80 hover:text-primary"
              }`}
            >
              {t("Blog")}
            </Link>

            {/* Contact Us */}
            <Link
              href="/contact"
              className={`text-sm tracking-wide font-medium transition-all relative py-2 ${
                location === "/contact"
                  ? "text-primary font-semibold after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-px after:bg-secondary"
                  : "text-foreground/80 hover:text-primary"
              }`}
            >
              {t("Contact Us")}
            </Link>
          </nav>

          {/* Right: Account, Cart, Admin */}
          <div className="flex items-center sm:gap-1">
            <Link href="/wishlist" aria-label={"Wishlist ("+wishlist.length+")"} className="relative grid size-9 place-items-center text-primary hover:bg-muted">
              <Heart size={17}/>
              {wishlist.length>0 && <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">{wishlist.length}</span>}
            </Link>
            <Button ref={searchToggle} variant="ghost" size="icon" aria-label="Toggle search"
              aria-expanded={searchOpen} aria-controls="store-search"
              onClick={() => { setShopOpen(false); setSearchOpen(!searchOpen); }}>
              {searchOpen ? <X /> : <Search />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLocation(isAuthenticated ? "/profile" : "/auth")}
              className="text-foreground hover:text-primary"
            >
              <User className="h-5 w-5" />
              <span className="sr-only">Profile</span>
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="relative text-foreground hover:text-primary"
              onClick={() => setLocation("/cart")}
            >
              <ShoppingBag className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                  {itemCount}
                </span>
              )}
              <span className="sr-only">Cart</span>
            </Button>

            {isStaff && (
              <Button
                variant="outline"
                size="sm"
                asChild
                className="hidden lg:inline-flex items-center gap-1.5 border-primary/40 text-primary hover:bg-primary hover:text-primary-foreground ml-1"
              >
                <Link href={adminHomePath}>
                  <LayoutDashboard className="h-4 w-4" />
                  <span className="sr-only 2xl:not-sr-only">{t("Admin Dashboard")}</span>
                </Link>
              </Button>
            )}
          </div>
        </div>

        {compare.length>0 && (location.startsWith("/gems") || location==="/") &&
          <Link href="/compare" className="flex min-h-10 items-center justify-center gap-2 border-t bg-[#f4f0e6] px-3 text-sm font-semibold text-primary hover:underline">
            <Scale size={16}/> Compare gemstones ({compare.length}) <ArrowRight size={15}/>
          </Link>}
        <div id="store-search" hidden={!searchOpen} className="absolute top-full inset-x-0 border-y bg-white shadow-md py-4 px-4">
          {searchOpen && <form onSubmit={handleSearch} className="max-w-xl mx-auto flex items-center">
            <input
              type="search" autoFocus aria-label="Search the collection"
              placeholder="Search gemstones..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="min-w-0 flex-1 h-11 rounded-l-md border border-r-0 border-input bg-background px-3.5 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
            />
            <Button
              type="submit"
              size="sm"
              className="h-11 px-4 rounded-l-none rounded-r-md bg-primary text-primary-foreground hover:bg-primary/90"
              aria-label="Search gemstones"
            >
              <Search className="h-4 w-4" />
            </Button>
          </form>}
        </div>
      </header>
    </>
  );
}
