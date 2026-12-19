import React, { useEffect, useState } from "react";
import {ReviewPanel} from "../components/ReviewPanel";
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
  { id: "default-1", image: "/images/banner1.png", alt: "Sone Gems showroom", href: "/gems" },
  { id: "default-2", image: "/images/banner2.png", alt: "Ceylon sapphires collection", href: "/gems?category=Sapphire" },
  { id: "default-3", image: "/images/banner3.png", alt: "Master gemologist craftsmanship", href: "/about" },
];

function getBannerHref(b: any): string {
  if (b.linkedGemId) return `/gems/${b.linkedGemId}`;
  if (b.linkedCategory) return `/gems?category=${encodeURIComponent(b.linkedCategory)}`;
  return "/gems";
}

export default function Home() {
  const { data: featuredGems, isLoading: isFeaturedLoading } = useGetFeaturedGems();
  useGetGemCategories();
  const { data: bannersData } = useListBanners();
  const { data: offersData } = useListOffers();
  const { data: allGemsData } = useListGems({ limit: 50 });

  const [heroApi, setHeroApi] = useState<CarouselApi>();
  const [activeSlide, setActiveSlide] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);

  const [offerBannerApi, setOfferBannerApi] = useState<CarouselApi>();
  const [activeOfferSlide, setActiveOfferSlide] = useState(0);
  const [isOfferBannerPaused, setIsOfferBannerPaused] = useState(false);

  const activeBanners = Array.isArray(bannersData)
    ? bannersData.filter(
        (b: any) => b.isActive && (!b.expiryDate || new Date(b.expiryDate) > new Date())
      )
    : [];

  // Separate Hero Banners vs Offer Banners
  const dbHeroBanners = activeBanners.filter((b: any) => b.bannerType === "hero");
  const offerBanners = activeBanners.filter((b: any) => b.bannerType !== "hero");

  const heroSlides =
    dbHeroBanners.length > 0
      ? dbHeroBanners.map((b: any) => ({
          id: `hero-${b.id}`,
          image: b.image,
          alt: b.linkedCategory ? `${b.linkedCategory} collection` : "Sone Gems hero banner",
          href: b.linkedGemId || b.linkedCategory ? getBannerHref(b) : null,
        }))
      : DEFAULT_HERO_SLIDES.map((s) => ({ ...s, href: null as string | null }));

  // Hero auto-scroll left
  useEffect(() => {
    if (!heroApi) return;
    const onSelect = () => setActiveSlide(heroApi.selectedScrollSnap());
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

  // Offer Banners auto-scroll left when more than 1
  useEffect(() => {
    if (!offerBannerApi) return;
    const onSelect = () => setActiveOfferSlide(offerBannerApi.selectedScrollSnap());
    offerBannerApi.on("select", onSelect);
    onSelect();
    return () => {
      offerBannerApi.off("select", onSelect);
    };
  }, [offerBannerApi]);

  useEffect(() => {
    if (!offerBannerApi || isOfferBannerPaused || offerBanners.length <= 1) return;
    const timer = window.setInterval(() => {
      offerBannerApi.scrollNext();
    }, 4000);
    return () => window.clearInterval(timer);
  }, [offerBannerApi, isOfferBannerPaused, offerBanners.length]);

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
      {/* Clean Hero Banner Slider (Compact height like reference, no overlay text) */}
      <section
        className="relative w-full h-[210px] sm:h-[290px] md:h-[360px] lg:h-[410px] bg-primary overflow-hidden"
        onMouseEnter={() => setIsHeroPaused(true)}
        onMouseLeave={() => setIsHeroPaused(false)}
      >
        <Carousel
          className="w-full h-full"
          opts={{ loop: true, align: "start" }}
          setApi={setHeroApi}
        >
          <CarouselContent className="h-full ml-0">
            {heroSlides.map((slide) => {
              const img = (
                <img
                  src={slide.image}
                  alt={slide.alt}
                  className="w-full h-full object-cover"
                />
              );
              return (
                <CarouselItem
                  key={slide.id}
                  className="pl-0 basis-full h-[210px] sm:h-[290px] md:h-[360px] lg:h-[410px] relative"
                >
                  {slide.href ? (
                    <Link href={slide.href} className="block w-full h-full">
                      {img}
                    </Link>
                  ) : (
                    img
                  )}
                </CarouselItem>
              );
            })}
          </CarouselContent>
        </Carousel>

        {heroSlides.length > 1 && (
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-black/25 backdrop-blur-xs px-3 py-1.5 rounded-full">
            {heroSlides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Go to hero slide ${idx + 1}`}
                onClick={() => heroApi?.scrollTo(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === activeSlide
                    ? "w-7 bg-secondary"
                    : "w-2 bg-white/60 hover:bg-white"
                }`}
              />
            ))}
          </div>
        )}
      </section>

      {/* Discover by Category */}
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

      {/* Offer Banners & Special Offers Section (Directly above Featured Gems) */}
      {(offerBanners.length > 0 || activeOffers.length > 0 || discountedGems.length > 0) && (
        <section className="py-16 bg-gradient-to-b from-amber-500/10 via-background to-background border-t border-border/50">
          <div className="container mx-auto px-4 md:px-6 space-y-12">
            {/* Offer Banners */}
            {offerBanners.length > 0 && (
              <div
                className="relative"
                onMouseEnter={() => setIsOfferBannerPaused(true)}
                onMouseLeave={() => setIsOfferBannerPaused(false)}
              >
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-4">
                  <div>
                    <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground">
                      Offers
                    </h2>
                  </div>
                </div>

                <Carousel
                  className="w-full"
                  opts={{ loop: true, align: "start" }}
                  setApi={setOfferBannerApi}
                >
                  <CarouselContent className="ml-0">
                    {offerBanners.map((banner: any) => (
                      <CarouselItem key={banner.id} className="pl-0 basis-full">
                        <Link href={getBannerHref(banner)} className="block group">
                          <div className="relative w-full aspect-[16/6] min-h-[180px] max-h-[380px] rounded-xl overflow-hidden border border-border shadow-md bg-muted">
                            <img
                              src={banner.image}
                              alt={banner.linkedCategory ? `${banner.linkedCategory} offer` : "Special offer banner"}
                              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                            />
                          </div>
                        </Link>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                </Carousel>

                {offerBanners.length > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-4">
                    {offerBanners.map((banner: any, idx: number) => (
                      <button
                        key={banner.id}
                        type="button"
                        aria-label={`Go to offer banner ${idx + 1}`}
                        onClick={() => offerBannerApi?.scrollTo(idx)}
                        className={`h-2 rounded-full transition-all ${
                          idx === activeOfferSlide
                            ? "w-7 bg-primary"
                            : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/60"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Active Discount Offers & Sale Gems */}
            {(activeOffers.length > 0 || discountedGems.length > 0) && (
              <div>
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/10 text-red-600 dark:text-red-400 text-xs font-semibold uppercase tracking-wider mb-3">
                      <Tag className="h-3.5 w-3.5" />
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
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
                    {discountedGems.slice(0, 4).map((gem) => (
                      <GemCard key={gem.id} gem={gem} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Featured Gems */}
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

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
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
      <ReviewPanel />
      <section aria-labelledby="faq-title" className="container mx-auto grid gap-8 px-5 py-16 md:grid-cols-[2fr_3fr] md:py-24">
        <div>
          
          <h2 id="faq-title" className="mt-3 text-4xl font-semibold tracking-tight">Frequently asked questions</h2>
          <div className="my-6 h-1 w-16 bg-[#d9b33e]" />
          <Link href="/contact" className="text-primary underline underline-offset-4">Ask us about a stone →</Link>
        </div>
        <div className="border-t">
          {[
            ["Will my gemstone come with a lab report?", "Our investment-grade stones come with independent laboratory reports. For a particular gem, send us its product link and we’ll confirm which documents are included."],
            ["How do I know if a sapphire has been heated?", "Check the treatment details on the product page. If you’re looking for an unheated sapphire, ask us to confirm the treatment findings on the lab report before you order."],
            ["Will the colour look the same in person?", "Lighting and screen settings can change how a stone looks. Ask to see it in daylight or arrange a showroom visit to compare stones in person."],
            ["Can I inspect and collect my gem in person?", "Yes. Choose store pickup and schedule an appointment during checkout to inspect and collect your stone at our Colombo 03 showroom."],
            ["Is delivery insured within Sri Lanka?", "Yes. We send orders in tamper-evident packaging with tracking and insurance until you sign for delivery."],
            ["What if my stone doesn’t match the description or certificate?", "Contact us within seven days of delivery to request a return or exchange. Keep the gemstone and its original lab certificate in their original condition."],
            ["Where can I review my purchase?", "Once your paid order is marked Delivered, open Order History and choose Review beside the gem. Select one to five stars and submit your comments."]
          ].map(([q,a],i)=><details key={q} className="group border-b py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">{q}<span aria-hidden className="text-2xl font-light text-primary group-open:rotate-45">+</span></summary>
            <p className="pt-3 leading-7 text-muted-foreground">{a} {i===0 && <Link className="underline" href="/certification">Gem Certification</Link>} {i===6 && <Link className="underline" href="/profile/orders">Order History</Link>} {(i===4||i===5) && <Link className="underline" href="/shipping">Shipping &amp; Returns</Link>}</p>
          </details>)}
        </div>
      </section>
    </div>
  );
}
