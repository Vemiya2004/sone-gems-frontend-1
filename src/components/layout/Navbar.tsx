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
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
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
  }
];

export function Navbar() {
  const { isAuthenticated, isStaff, isAdmin, permissions } = useAuth();
  const { itemCount } = useCart();
  const { language, setLanguage, currency, setCurrency, t } = useSettings();
  const [location, setLocation] = useLocation();
  const search = useSearch();
  const adminHomePath = getFirstAllowedAdminPath(isAdmin, permissions);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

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
      setLocation(`/gems?search=${encodeURIComponent(searchQuery)}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  const handleMouseEnterShop = () => {
    if (shopTimeoutRef.current) clearTimeout(shopTimeoutRef.current);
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
  }, [location, search]);

  return (
    <>
      {/* 1. Announcement Bar - Auto-scrolling marquee */}
      <div className="bg-[#111111] text-white text-xs md:text-sm font-medium tracking-wide border-b border-white/10">
        <div className="container mx-auto px-4 py-2 flex items-center justify-between gap-3">
          <div className="hidden md:block w-24 shrink-0"></div>
          
          <div className="flex-1 overflow-hidden relative">
            <div className="flex w-max animate-marquee whitespace-nowrap font-normal tracking-wider text-neutral-200">
              <span className="mx-8">{t("Free Shipping On All Orders")}</span>
              <span className="text-secondary">•</span>
              <span className="mx-8">Island-wide delivery</span>
              <span className="text-secondary">•</span>
              <span className="mx-8">{t("Free Shipping On All Orders")}</span>
              <span className="text-secondary">•</span>
              <span className="mx-8">Island-wide delivery</span>
              <span className="text-secondary">•</span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="bg-[#111111] text-neutral-300 hover:text-white border-none outline-none cursor-pointer uppercase text-xs"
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
              className="bg-[#111111] text-neutral-300 hover:text-white border-none outline-none cursor-pointer uppercase text-xs font-semibold"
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
      <header className="sticky top-0 z-50 w-full bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-neutral-200 dark:border-slate-800 transition-colors">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          
          {/* Left: Mobile Toggle & Brand Logo */}
          <div className="flex items-center gap-4">
            {/* Mobile Menu Button */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden text-foreground">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Toggle navigation menu</span>
                </Button>
              </SheetTrigger>

              <SheetContent side="left" className="w-[320px] sm:w-[380px] p-0 overflow-y-auto">
                <div className="p-6 border-b border-border">
                  <Link href="/" onClick={() => setMobileMenuOpen(false)} className="inline-block">
                    <span className="font-serif text-2xl font-bold tracking-tight text-primary">Sone Gems</span>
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

                  {/* Shop - Expandable Accordion */}
                  <div className="border-y border-border py-2">
                    <button
                      type="button"
                      onClick={() => setMobileShopExpanded(!mobileShopExpanded)}
                      className="w-full flex items-center justify-between py-2 text-base font-medium text-foreground hover:text-primary transition-colors"
                    >
                      <span>{t("Shop")}</span>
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

                  {/* Birthstones */}
                  <Link
                    href="/birthstones"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block py-2 text-base font-medium transition-colors ${location === "/birthstones" ? "text-primary font-semibold" : "text-foreground hover:text-primary"}`}
                  >
                    {t("Birthstones")}
                  </Link>

                  {/* About Us */}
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

            {/* Brand Logo */}
            <Link href="/" className="flex items-center gap-2 group">
              <span
                id="sone-gems-brand-logo"
                className="font-serif text-2xl md:text-3xl font-bold tracking-tight text-primary transition-opacity group-hover:opacity-90"
              >
                Sone Gems
              </span>
            </Link>
          </div>

          {/* Center: Desktop Navigation Links (Home, Shop, Birthstones, About Us, Blog, Contact Us) */}
          <nav className="hidden md:flex items-center gap-8 lg:gap-10">
            {/* Home */}
            <Link
              href="/"
              className={`text-sm tracking-wide font-medium transition-all relative py-2 ${
                location === "/"
                  ? "text-primary font-semibold after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-primary"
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
                onClick={() => setShopOpen(!shopOpen)}
                className={`flex items-center gap-1.5 text-sm tracking-wide font-medium transition-all ${
                  location.startsWith("/gems") || shopOpen
                    ? "text-primary font-semibold"
                    : "text-foreground/80 hover:text-primary"
                }`}
                aria-expanded={shopOpen}
              >
                <span>{t("Shop")}</span>
                <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${shopOpen ? "rotate-180" : ""}`} />
              </button>

              {/* Mega-menu panel */}
              {shopOpen && (
                <div
                  className="absolute left-0 right-0 top-full mx-auto w-full max-w-5xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 rounded-b-2xl shadow-2xl p-6 z-50 animate-in fade-in slide-in-from-top-2 duration-200"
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

            {/* Birthstones */}
            <Link
              href="/birthstones"
              className={`text-sm tracking-wide font-medium transition-all relative py-2 ${
                location === "/birthstones"
                  ? "text-primary font-semibold after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-primary"
                  : "text-foreground/80 hover:text-primary"
              }`}
            >
              {t("Birthstones")}
            </Link>

            {/* About Us */}
            <Link
              href="/about"
              className={`text-sm tracking-wide font-medium transition-all relative py-2 ${
                location === "/about"
                  ? "text-primary font-semibold after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-primary"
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
                  ? "text-primary font-semibold after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-primary"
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
                  ? "text-primary font-semibold after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-primary"
                  : "text-foreground/80 hover:text-primary"
              }`}
            >
              {t("Contact Us")}
            </Link>
          </nav>

          {/* Right: Search, Account, Cart */}
          <div className="flex items-center gap-1 md:gap-3">
            {searchOpen ? (
              <form onSubmit={handleSearch} className="flex items-center relative animate-in fade-in slide-in-from-right-4">
                <input
                  type="text"
                  placeholder="Search sapphires, rubies..."
                  className="h-9 w-48 md:w-64 rounded-full border border-input bg-background px-4 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary pr-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 h-9 w-9 text-muted-foreground hover:text-foreground"
                  onClick={() => setSearchOpen(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </form>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSearchOpen(true)}
                className="text-foreground hover:text-primary"
              >
                <Search className="h-5 w-5" />
                <span className="sr-only">Search</span>
              </Button>
            )}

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
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-[10px] rounded-full bg-primary text-primary-foreground">
                  {itemCount}
                </Badge>
              )}
              <span className="sr-only">Cart</span>
            </Button>

            {isStaff && (
              <Button
                variant="outline"
                size="sm"
                asChild
                className="hidden md:inline-flex items-center gap-1.5 border-primary/40 text-primary hover:bg-primary hover:text-primary-foreground ml-1"
              >
                <Link href={adminHomePath}>
                  <LayoutDashboard className="h-4 w-4" />
                  <span>{t("Admin Dashboard")}</span>
                </Link>
              </Button>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
