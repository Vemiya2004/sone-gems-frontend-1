import React, { useEffect, useState } from "react";
import { Link } from "wouter";
import {
  useGetFeaturedGems,
  useGetGemCategories,
  useListBanners,
  useListGems,
  useListOffers,
} from "@/api-client";
import { GemCard } from "@/components/shared/GemCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Carousel,
  CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { Tag, Sparkles, ArrowRight, Calendar } from "lucide-react";

const DEFAULT_HERO_SLIDES = [
  { id: "default-1", image: "/images/banner1.png", alt: "Luxury jewelry store interior", href: "/gems" },
  { id: "default-2", image: "/images/banner2.png", alt: "Sapphires on dark slate", href: "/gems?category=Sapphire" },
  { id: "default-3", image: "/images/banner3.png", alt: "Jeweler inspecting emerald", href: "/about" },
];

export default function Home() {
  const { data: featuredGems, isLoading: isFeaturedLoading } = useGetFeaturedGems();
  useGetGemCategories();
  const { data: bannersData } = useListBanners();
  const { data: offersData } = useListOffers();
  const { data: allGemsData } = useListGems({ limit: 50 });

  const [heroApi, setHeroApi] = useState<CarouselApi>();
  const [activeSlide, setActiveSlide] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);

  const activeBanners = Array.isArray(bannersData)
    ? bannersData.filter(
        (b: any) => b.isActive && (!b.expiryDate || new Date(b.expiryDate) > new Date())
      )
    : [];

  const heroSlides = [
    ...activeBanners.map((b: any) => ({
      id: `banner-${b.id}`,
      image: b.image,
      alt: b.linkedCategory ? `${b.linkedCategory} collection` : "Sone Gems featured banner",
      href: b.linkedGemId
        ? `/gems/${b.linkedGemId}`
        : b.linkedCategory
        ? `/gems?category=${encodeURIComponent(b.linkedCategory)}`
        : "/gems",
    })),
    ...DEFAULT_HERO_SLIDES,
  ];

  // Auto-scroll hero carousel left continuously
  useEffect(() => {
    if (!heroApi) return;

    const onSelect = () => {
      setActiveSlide(heroApi.selectedScrollSnap());
    };
    heroApi.on("select", onSelect);
    onSelect();

    return () => {
      heroApi.off("select", onSelect);
    };
  }, [heroApi]);

  useEffect(() => {
    if (!heroApi || isHeroPaused || heroSlides.length <= 1) return;

    const timer = window.setInterval(() => {
      heroApi.scrollNext();
    }, 4500);

    return () => window.clearInterval(timer);
  }, [heroApi, isHeroPaused, heroSlides.length]);

  const activeOffers = Array.isArray(offersData)
    ? offersData.filter(
        (o: any) => o.isActive && (!o.expiryDate || new Date(o.expiryDate) > new Date())
      )
    : [];

  const discountedGems = (allGemsData?.gems || []).filter(
    (g) => !g.soldOut && g.discountedPrice != null && g.discountedPrice < g.price
  );

  const mockCategories = [
    { name: "Sapphire", image: "/images/sapphire.png" },
    { name: "Ruby", image: "/images/ruby.png" },
    { name: "Emerald", image: "/images/emerald.png" },
    { name: "Alexandrite", image: "/images/alexandrite.png" },
    { name: "Spinel", image: "/images/spinel.png" },
    { name: "Cat's Eye", image: "/images/catseye.png" },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section with Auto-Scrolling Carousel */}
      <section
        className="relative h-[80vh] min-h-[600px] w-full bg-primary flex items-center overflow-hidden"
        onMouseEnter={() => setIsHeroPaused(true)}
        onMouseLeave={() => setIsHeroPaused(false)}
      >
        <div className="absolute inset-0 z-0">
          <Carousel
            className="w-full h-full"
            opts={{ loop: true, align: "start" }}
            setApi={setHeroApi}
          >
            <CarouselContent className="h-full ml-0">
              {heroSlides.map((slide) => (
                <CarouselItem
                  key={slide.id}
                  className="pl-0 basis-full h-[80vh] min-h-[600px] relative"
                >
                  <img
                    src={slide.image}
                    alt={slide.alt}
                    className="w-full h-full object-cover opacity-65"
                  />
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
          <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/50 to-transparent pointer-events-none" />
        </div>

        <div className="container relative z-10 mx-auto px-4 md:px-6">
          <div className="max-w-2xl text-white">
            <h1 className="font-serif text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-tight">
              Unearth <span className="text-secondary italic">Ceylon's</span> Finest
            </h1>
            <p className="text-lg md:text-xl font-light mb-8 text-white/90 leading-relaxed">
              Discover our curated collection of premium Sri Lankan gemstones. From breathtaking sapphires to rare alexandrites, each piece is a masterpiece of nature.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button asChild size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 text-base px-8 font-medium">
                <Link href="/gems">Shop Collection</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white text-white hover:bg-white/10 hover:text-white text-base px-8 font-medium">
                <Link href="/about">Our Heritage</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Slide Indicator Dots */}
        {heroSlides.length > 1 && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
            {heroSlides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Go to slide ${idx + 1}`}
                onClick={() => heroApi?.scrollTo(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === activeSlide
                    ? "w-8 bg-secondary"
                    : "w-2 bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        )}
      </section>

      {/* Special Offers Section (shown when active offers exist) */}
      {(activeOffers.length > 0 || discountedGems.length > 0) && (
        <section className="py-16 bg-gradient-to-b from-amber-500/10 via-background to-background border-b border-border/60">
          <div className="container mx-auto px-4 md:px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/10 text-red-600 dark:text-red-400 text-xs font-semibold uppercase tracking-wider mb-3">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Exclusive Offers</span>
                </div>
                <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-3">
                  Special Gemstone Offers
                </h2>
                <div className="h-1 w-20 bg-secondary mb-3" />
                <p className="text-muted-foreground">
                  Limited-time savings on selected natural Ceylon gemstones.
                </p>
              </div>
              <Button asChild variant="outline">
                <Link href="/gems?sale=true">
                  View All Offers <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>

            {activeOffers.length > 0 && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
                {activeOffers.map((offer: any) => {
                  const targetHref =
                    offer.categories?.length === 1
                      ? `/gems?category=${encodeURIComponent(offer.categories[0])}&sale=true`
                      : "/gems?sale=true";
                  return (
                    <Link key={offer.id} href={targetHref} className="block group">
                      <div className="h-full rounded-xl border border-red-500/25 bg-card p-5 shadow-sm hover:shadow-md hover:border-red-500/50 transition-all flex items-center justify-between gap-4">
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex items-center gap-2">
                            <Tag className="h-4 w-4 text-red-600 shrink-0" />
                            <span className="font-serif text-xl font-bold text-foreground">
                              {offer.percentage}% OFF
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {offer.categories?.length > 0 ? (
                              offer.categories.map((cat: string) => (
                                <Badge key={cat} variant="secondary" className="text-xs">
                                  {cat}
                                </Badge>
                              ))
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                {offer.gemIds?.length || 0} selected gemstone
                                {(offer.gemIds?.length || 0) === 1 ? "" : "s"}
                              </span>
                            )}
                          </div>
                          {offer.expiryDate && (
                            <p className="text-xs text-muted-foreground flex items-center gap-1 pt-1">
                              <Calendar className="h-3 w-3" />
                              Ends {new Date(offer.expiryDate).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}

            {discountedGems.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {discountedGems.slice(0, 4).map((gem) => (
                  <GemCard key={gem.id} gem={gem} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">Discover by Category</h2>
            <div className="h-1 w-20 bg-secondary mx-auto mb-4"></div>
            <p className="text-muted-foreground max-w-2xl mx-auto">Explore our extensive range of precious and semi-precious stones, ethically sourced from the famous mines of Sri Lanka.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
            {mockCategories.map((cat, i) => (
              <Link key={i} href={`/gems?category=${cat.name}`} className="group block">
                <div className="relative aspect-square overflow-hidden rounded-full mb-4 bg-muted border border-border">
                  <img src={cat.image} alt={cat.name} className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-110" loading="lazy" />
                  <div className="absolute inset-0 bg-primary/20 group-hover:bg-primary/0 transition-colors duration-500"></div>
                </div>
                <h3 className="text-center font-serif text-lg font-medium group-hover:text-primary transition-colors">{cat.name}</h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-muted/30 border-y border-border/50">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">Featured Gems</h2>
              <div className="h-1 w-20 bg-secondary mb-4"></div>
              <p className="text-muted-foreground">Handpicked selections of extraordinary quality and brilliance.</p>
            </div>
            <Button asChild variant="outline" className="hidden md:flex">
              <Link href="/gems">View All Gems</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {isFeaturedLoading ? (
              Array(4).fill(0).map((_, i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="w-full aspect-square" />
                  <Skeleton className="h-4 w-1/3 mx-auto" />
                  <Skeleton className="h-6 w-3/4 mx-auto" />
                  <Skeleton className="h-4 w-1/2 mx-auto" />
                </div>
              ))
            ) : Array.isArray(featuredGems) && featuredGems.length > 0 ? (
              featuredGems.slice(0, 4).map(gem => (
                <GemCard key={gem.id} gem={gem} />
              ))
            ) : (
              <div className="col-span-full py-12 text-center text-muted-foreground">
                No featured gems at the moment.
              </div>
            )}
          </div>
          
          <div className="mt-10 text-center md:hidden">
            <Button asChild variant="outline" className="w-full">
              <Link href="/gems">View All Gems</Link>
            </Button>
          </div>
        </div>
      </section>
      
      <section className="py-24 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="order-2 md:order-1 relative aspect-square md:aspect-[4/3] overflow-hidden rounded-sm">
               <img src="/images/banner3.png" alt="Master craftsman" className="object-cover w-full h-full" />
            </div>
            <div className="order-1 md:order-2 space-y-6">
              <h2 className="font-serif text-3xl md:text-5xl font-bold mb-4">The Artisan's Touch</h2>
              <p className="text-primary-foreground/80 text-lg font-light leading-relaxed">
                For over three decades, Sone Gems has been synonymous with unparalleled quality. Each gemstone passes through the hands of our master cutters, honoring traditional Sri Lankan techniques while bringing out maximum brilliance.
              </p>
              <p className="text-primary-foreground/80 text-lg font-light leading-relaxed">
                We guarantee the authenticity and ethical sourcing of every piece, complete with independent certification from globally recognized gemological laboratories.
              </p>
              <div className="pt-4">
                <Button asChild variant="outline" className="border-secondary text-secondary hover:bg-secondary hover:text-secondary-foreground">
                  <Link href="/about">Learn More</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
