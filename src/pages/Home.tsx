import { StoreImage } from "@/components/shared/StoreImage";
import React, { useEffect, useState } from "react";
import {ReviewPanel} from "../components/ReviewPanel";
import { Link } from "wouter";
import {
  useGetFeaturedGems,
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
import { Tag, ArrowLeft, ArrowRight, Calendar } from "lucide-react";

const DEFAULT_HERO_SLIDES = [
  { id: "sapphire", image: "/images/sapphire.png", alt: "Blue sapphire", href: "/gems?category=Sapphire", title: "Sapphires of", accent: "Sri Lanka", action: "Explore sapphires" },
  { id: "showroom", image: "/images/banner1.png", alt: "Gemstone showroom", href: "/gems", title: "The gemstone", accent: "collection", action: "Shop all gemstones" },
  { id: "craft", image: "/images/banner3.png", alt: "A cutter inspecting an emerald", href: "/about", title: "The hands behind", accent: "each cut", action: "Our story" },
];

function getBannerHref(b: any): string {
  if (b.linkedGemId) return `/gems/${b.linkedGemId}`;
  if (b.linkedCategory) return `/gems?category=${encodeURIComponent(b.linkedCategory)}`;
  return "/gems";
}

export default function Home() {

  const { data: featuredGems, isLoading: isFeaturedLoading } = useGetFeaturedGems();

  const { data: bannersData } = useListBanners();
  const { data: offersData } = useListOffers();
  const { data: allGemsData } = useListGems({ limit: 50 });

  const [heroApi, setHeroApi] = useState<CarouselApi>();
  const [activeSlide, setActiveSlide] = useState(0);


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
          alt: b.linkedCategory ? `${b.linkedCategory} collection` : "Gemstone collection",
          href: getBannerHref(b),
          title: b.linkedCategory || "The gemstone",
          accent: "collection",
          action: b.linkedGemId ? "View gemstone" : "Explore collection",
        }))
      : DEFAULT_HERO_SLIDES;

  // Manual navigation keeps each photograph in view until the visitor moves on.
  useEffect(() => {
    if (!heroApi) return;
    const onSelect = () => setActiveSlide(heroApi.selectedScrollSnap());
    heroApi.on("select", onSelect);
    onSelect();
    return () => {
      heroApi.off("select", onSelect);
    };
  }, [heroApi]);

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
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !offerBannerApi || isOfferBannerPaused || offerBanners.length <= 1) return;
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

  const categories = [
    { name: "Sapphire", image: "/images/sapphire.png" },
    { name: "Ruby", image: "/images/ruby.png" },
    { name: "Emerald", image: "/images/emerald.png" },
    { name: "Alexandrite", image: "/images/alexandrite.png" },
    { name: "Spinel", image: "/images/spinel.png" },
    { name: "Cat's Eye", image: "/images/catseye.png" },
  ];

  const featured = Array.isArray(featuredGems) ? featuredGems.filter(g => !g.soldOut).slice(0, 4) : [];
  const arrivals = (allGemsData?.gems ?? []).filter(g => !g.soldOut && !featured.some(f => f.id === g.id)).slice(0, 4);
  const current = heroSlides[activeSlide] ?? heroSlides[0];

  return (
    <div className="home-page">
      <section aria-label="Collection highlights" className="relative bg-[#031b15] text-white overflow-hidden">
        <Carousel opts={{ loop: true }} setApi={setHeroApi}>
          <CarouselContent className="ml-0">
            {heroSlides.map((slide, index) => (
              <CarouselItem key={slide.id} className="pl-0" aria-hidden={index !== activeSlide}>
                <Link href={slide.href} tabIndex={-1} className="block relative h-[475px] md:h-[clamp(420px,36vw,600px)]">
                  <StoreImage sizes="(max-width: 767px) 800px, 100vw" fetchPriority={index === activeSlide ? "high" : "low"} src={slide.image} alt={slide.alt} loading={index ? "lazy" : "eager"}
                    className={slide.id === "sapphire" ? "absolute right-0 top-0 w-full h-[62%] object-cover md:h-full md:w-[62%]" : "w-full h-full object-cover"} />
                  <div className="absolute inset-0 bg-[linear-gradient(0deg,#031b15_0%,#031b15_39%,transparent_67%)] md:bg-[linear-gradient(90deg,#031b15_5%,#031b15_38%,transparent_66%)]" />
                </Link>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
        <div className="pointer-events-none absolute inset-0 mx-auto flex max-w-[1600px] flex-col justify-end px-6 pb-16 md:justify-center md:px-[8%] md:pb-8">
          <div aria-live="polite">
            <h1 className="text-[44px] md:text-[clamp(54px,5.75vw,96px)] !leading-[.98]">
              {current.title}<br/><em className="font-medium text-[#ecce94]">{current.accent}</em>
            </h1>
            <Link href={current.href} className="pointer-events-auto mt-6 inline-flex items-center gap-6 bg-[#faf9f6] px-6 py-3.5 text-sm font-semibold text-primary transition-colors hover:bg-[#ecce94] md:mt-9">
              {current.action} <ArrowRight size={17} />
            </Link>
          </div>
        </div>
        {heroSlides.length > 1 && <div className="absolute inset-x-6 bottom-2 flex items-center gap-4 md:inset-x-[8%] md:bottom-5">
          <span className="text-xs tabular-nums tracking-widest">{String(activeSlide+1).padStart(2,"0")}</span>
          <div className="flex w-28 items-center">
            {heroSlides.map((slide,i) => <button key={slide.id} aria-label={slide.alt} aria-current={activeSlide===i} className="flex h-10 flex-1 items-center" onClick={()=>heroApi?.scrollTo(i)}>
              <span className={activeSlide===i ? "w-full h-0.5 bg-[#ecce94]" : "w-full h-px bg-white/40"} />
            </button>)}
          </div>
          <span className="text-xs tabular-nums tracking-widest text-white/80">{String(heroSlides.length).padStart(2,"0")}</span>
          <div className="ml-auto flex gap-2">
            <button aria-label="Previous slide" className="grid size-10 place-items-center rounded-full border border-white/60 bg-black/25 hover:bg-black/50" onClick={()=>heroApi?.scrollPrev()}><ArrowLeft size={18}/></button>
            <button aria-label="Next slide" className="grid size-10 place-items-center rounded-full border border-white/60 bg-black/25 hover:bg-black/50" onClick={()=>heroApi?.scrollNext()}><ArrowRight size={18}/></button>
          </div>
        </div>}
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-10 md:px-[6%] md:py-14">
        <div className="mb-6 flex items-center justify-between gap-2 md:mb-9">
          <h2 className="text-3xl text-primary md:text-5xl">Shop by gemstone</h2>
          <Link href="/gems" className="flex items-center gap-2 whitespace-nowrap text-sm font-semibold text-primary hover:underline">View all <ArrowRight size={16}/></Link>
        </div>
        <div className="grid grid-cols-3 gap-x-4 gap-y-6 md:grid-cols-6 md:gap-7">
          {categories.map(cat => (
            <Link key={cat.name} href={`/gems?category=${encodeURIComponent(cat.name)}`} className="group text-center">
              <div className="mx-auto aspect-square max-w-40 overflow-hidden rounded-full">
                <StoreImage sizes="(max-width: 600px) 29vw, 160px" src={cat.image} alt="" className="size-full object-cover motion-safe:transition-transform duration-500 group-hover:scale-110" loading="lazy" />
              </div>
              <span className="mt-3 block text-sm font-medium group-hover:underline underline-offset-4 md:text-base">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {[{title:"New arrivals", items:arrivals}, {title:"Featured gemstones", items:featured}].map(({title,items}) =>
        items.length > 0 && <section key={title} className="mx-auto max-w-[1440px] border-t px-5 py-10 md:px-[6%] md:py-14">
          <div className="mb-6 flex items-center justify-between gap-2">
            <h2 className="text-3xl text-primary md:text-5xl">{title}</h2>
            <Link href="/gems" className="flex items-center gap-2 whitespace-nowrap text-sm font-semibold text-primary hover:underline">View all <ArrowRight size={16}/></Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            {items.map(gem => <GemCard key={gem.id} gem={gem}/>)}
          </div>
        </section>
      )}
      {isFeaturedLoading && <Skeleton className="mx-auto my-10 h-48 w-11/12" />}

      {(offerBanners.length > 0 || activeOffers.length > 0 || discountedGems.length > 0) && (
        <section className="py-12 bg-white border-t border-border/50">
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
                            <StoreImage loading="lazy" sizes="100vw"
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

      <section className="grid bg-primary text-white md:grid-cols-2">
        <StoreImage sizes="(min-width: 768px) 50vw, 100vw" src="/images/banner3.png" loading="lazy" alt="Inspecting the cut of a green gemstone" className="h-full max-h-[490px] w-full object-cover" />
        <div className="max-w-xl self-center px-6 py-12 md:px-[12%] md:py-20">
          <h2 className="text-4xl md:text-5xl">The art of cutting</h2>
          <p className="mt-5 leading-7 text-white/85">Before the first cut, a gem cutter turns the rough stone in the light. The direction of its colour and the position of tiny inclusions help determine its final shape.</p>
          <Link href="/about" className="mt-7 inline-flex items-center gap-3 border-b border-[#ecce94] pb-1">Our story <ArrowRight size={16}/></Link>
        </div>
      </section>
      <section className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-6 py-12 md:py-16">
        <div><h2 className="mb-2 text-3xl text-primary md:text-4xl">Choosing a gemstone</h2>
          <p>Look up a stone by name, explore its colours and learn what makes it distinct.</p>
        </div>
        <Link href="/educational" className="inline-flex items-center gap-4 border border-primary px-5 py-3 text-sm font-semibold text-primary hover:bg-primary hover:text-white">Gemstone guide A–Z <ArrowRight size={16}/></Link>
      </section>
      <ReviewPanel />
      <section aria-labelledby="faq-title" className="container mx-auto grid gap-8 px-5 py-16 md:grid-cols-[2fr_3fr] md:py-24">
        <div>
          
          <h2 id="faq-title" className="mt-3 text-4xl font-semibold tracking-tight">Frequently asked questions</h2>
          <div className="my-6 h-px w-16 bg-secondary" />
          <Link href="/contact" className="text-primary underline underline-offset-4">Ask us about a stone →</Link>
        </div>
        <div className="border-t">
          {[
            ["Will my gemstone come with a lab report?", "Our investment-grade stones come with independent laboratory reports. For a particular gem, send us its product link and we’ll confirm which documents are included."],
            ["How do I know if a sapphire has been heated?", "Check the treatment details on the product page. If you’re looking for an unheated sapphire, ask us to confirm the treatment findings on the lab report before you order."],
            ["Will the colour look the same in person?", "Lighting and screen settings can change how a stone looks. Ask to see it in daylight or arrange a showroom visit to compare stones in person."],
            ["Can I inspect and collect my gem in person?", "Yes. Choose store pickup and schedule an appointment during checkout to inspect and collect your stone at our showroom."],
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
