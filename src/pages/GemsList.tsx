import { StoreImage } from "@/components/shared/StoreImage";
import React, { useMemo, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { listGems, useGetGemCategories, Gem } from "@/api-client";
import { GemCard, sellingPrice } from "@/components/shared/GemCard";
import { useCart } from "@/context/CartContext";
import { useSettings } from "@/context/SettingsContext";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Search,
  Tag,
  LayoutGrid,
  List,
  SlidersHorizontal,
  ArrowRight,
  X,
} from "lucide-react";

const COLOR_FILTERS = [
  { label: "Blue", colorKey: "blue", swatch: "#1d4ed8" },
  { label: "Green", colorKey: "green", swatch: "#15803d" },
  { label: "Yellow", colorKey: "yellow", swatch: "#eab308" },
  { label: "Pink", colorKey: "pink", swatch: "#ec4899" },
  { label: "Teal", colorKey: "teal", swatch: "#0f766e" },
  { label: "Red", colorKey: "red", swatch: "#dc2626" },
  { label: "Padparadscha", colorKey: "padparadscha", swatch: "#fb7185" },
  { label: "White", colorKey: "white", swatch: "#e2e8f0" },
  { label: "Violet", colorKey: "violet", swatch: "#7c3aed" },
  { label: "Orange", colorKey: "orange", swatch: "#ea580c" },
];

function getSwatchColor(name: string): string {
  const n = name.toLowerCase();
  if (n.includes("royal") || n.includes("blue")) return "#1d4ed8";
  if (n.includes("forest") || n.includes("green")) return "#15803d";
  if (n.includes("teal")) return "#0f766e";
  if (n.includes("yellow") || n.includes("canary") || n.includes("honey")) return "#eab308";
  if (n.includes("pink") || n.includes("padparadscha")) return "#ec4899";
  if (n.includes("red") || n.includes("pigeon")) return "#dc2626";
  if (n.includes("white") || n.includes("colorless")) return "#e2e8f0";
  if (n.includes("violet") || n.includes("purple")) return "#7c3aed";
  if (n.includes("orange")) return "#ea580c";
  return "#94a3b8";
}

function parseCarat(weight?: string | null): number | null {
  if (!weight) return null;
  const match = weight.match(/[\d.]+/);
  return match ? Number(match[0]) : null;
}

const COLLECTION_TILES = [
  { name: "Sapphire", href: "/gems?category=Sapphire", image: "/images/sapphire.png" },
  {
    name: "Ruby",
    href: "/gems?category=Ruby",
    image: "/images/ruby.png",
  },
  {
    name: "Emerald",
    href: "/gems?category=Emerald",
    image: "/images/emerald.png",
  },
  {
    name: "Alexandrite",
    href: "/gems?category=Alexandrite",
    image: "/images/alexandrite.png",
  },
  {
    name: "Cat's Eye",
    href: "/gems?category=Cat%27s+Eye",
    image: "/images/catseye.png",
  },
  {
    name: "Spinel",
    href: "/gems?category=Spinel",
    image: "/images/spinel.png",
  },
];

export default function GemsList() {
  const [location, setLocation] = useLocation();
  const queryString = useSearch();
  const searchParams = new URLSearchParams(queryString);
  const initialCategory = searchParams.get("category") || "";
  const initialSearch = searchParams.get("search") || "";
  const initialColor = searchParams.get("color") || "";
  const initialSaleOnly = searchParams.get("sale") === "true";
  const initialViewAll = !!queryString;

  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState(initialSearch);
  const [selectedSapphireColor, setSelectedSapphireColor] = useState(initialColor);
  const [saleOnly, setSaleOnly] = useState(initialSaleOnly);
  const [viewAllProducts, setViewAllProducts] = useState(initialViewAll);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState<string>("newest");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Sidebar filters
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedShapes, setSelectedShapes] = useState<string[]>([]);
  const [minCarat, setMinCarat] = useState("");
  const [maxCarat, setMaxCarat] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const { addItem } = useCart();
  const {currency, exchangeRates} = useSettings();
  const rate = exchangeRates[currency] || 1;
  const { toast } = useToast();

  React.useEffect(() => {
    const params = new URLSearchParams(queryString);
    setCategory(params.get("category") || "");
    setSearch(params.get("search") || "");
    setSelectedSapphireColor(params.get("color") || "");
    setSaleOnly(params.get("sale") === "true");
    setViewAllProducts(!!queryString);
    setMinCarat(""); setMaxCarat(""); setMinPrice(""); setMaxPrice("");
    setSelectedColors([]);
    setSelectedShapes([]);
  }, [location, queryString]);

  // Sapphire menu links use color keys for catalog subcategories, not shade descriptions.
  const sapphireKey = selectedSapphireColor.trim().toLowerCase();
  const sapphireCategory = category.toLowerCase() === "sapphire" &&
    ["blue", "green", "yellow", "pink", "teal", "white", "star", "padparadscha"].includes(sapphireKey)
    ? sapphireKey[0].toUpperCase() + sapphireKey.slice(1) + " Sapphire"
    : "";

  const params = {
    category: sapphireCategory || category || undefined,
    search: search.trim() || undefined,
    sortBy: sortBy === "popular" ? "popular" : undefined,
    limit: 100,
  };
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["catalogue", params],
    enabled: !!queryString || viewAllProducts,
    queryFn: async ({signal}) => {
      const first = await listGems({ ...params, page: 1 }, {signal});
      const gems = [...first.gems];
      for (let page = 2; page <= first.totalPages; page++) {
        const next = await listGems({ ...params, page }, {signal});
        gems.push(...next.gems);
      }
      return gems;
    },
  });
  const { data: categories } = useGetGemCategories();

  const allLoadedGems = useMemo(() => {
    const gems = data || [];
    return sapphireCategory
      ? gems.filter(g => g.category?.trim().toLowerCase() === sapphireCategory.toLowerCase())
      : gems;
  }, [data, sapphireCategory]);

  // Derive available colour & shape facet counts from loaded gems
  const colorFacets = useMemo(() => {
    const map = new Map<string, number>();
    allLoadedGems.forEach((g) => {
      if (g.colour?.trim()) {
        const key = g.colour.trim();
        map.set(key, (map.get(key) || 0) + 1);
      }
    });
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [allLoadedGems]);

  const shapeFacets = useMemo(() => {
    const map = new Map<string, number>();
    allLoadedGems.forEach((g) => {
      if (g.shapeAndCut?.trim()) {
        const key = g.shapeAndCut.trim();
        map.set(key, (map.get(key) || 0) + 1);
      }
    });
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [allLoadedGems]);

  const filteredGems = useMemo(() => {
    const matches = allLoadedGems.filter((g) => {
      if (saleOnly && !(g.discountedPrice != null && g.discountedPrice < g.price)) {
        return false;
      }

      if (selectedSapphireColor && !sapphireCategory) {
        const key = selectedSapphireColor.toLowerCase();
        const matchesColorField = (g.colour || "").toLowerCase().includes(key);
        const matchesName = (g.name || "").toLowerCase().includes(key);
        const matchesCat = (g.category || "").toLowerCase().includes(key);
        if (!matchesColorField && !matchesName && !matchesCat) return false;
      }

      if (selectedColors.length > 0) {
        const gCol = (g.colour || "").trim().toLowerCase();
        if (!selectedColors.some((c) => c.toLowerCase() === gCol)) return false;
      }

      if (selectedShapes.length > 0) {
        const gShape = (g.shapeAndCut || "").trim().toLowerCase();
        if (!selectedShapes.some((s) => s.toLowerCase() === gShape)) return false;
      }

      const ct = parseCarat(g.weight);
      if (minCarat && ct !== null && ct < Number(minCarat)) return false;
      if (maxCarat && ct !== null && ct > Number(maxCarat)) return false;

      if ((minCarat || maxCarat) && ct === null) return false;
      const effectivePrice = Math.round(sellingPrice(g) * rate);
      if (minPrice && effectivePrice < Number(minPrice)) return false;
      if (maxPrice && effectivePrice > Number(maxPrice)) return false;

      return true;
    });
    if (sortBy.startsWith("price_")) matches.sort((a,b) => (sellingPrice(a)-sellingPrice(b)) * (sortBy === "price_asc" ? 1 : -1));
    return matches;
  }, [
    rate, sortBy, allLoadedGems,
    sapphireCategory,
    saleOnly,
    selectedSapphireColor,
    selectedColors,
    selectedShapes,
    minCarat,
    maxCarat,
    minPrice,
    maxPrice,
  ]);

  const handleSelectColorFilter = (colorKey: string) => {
    if (selectedSapphireColor.toLowerCase() === colorKey.toLowerCase()) {
      setSelectedSapphireColor("");
    } else {
      setSelectedSapphireColor(colorKey);
    }
  };

  const clearAllFilters = () => {
    setCategory("");
    setSearch("");
    setSelectedSapphireColor("");
    setSaleOnly(false);
    setViewAllProducts(true);
    setSelectedColors([]);
    setSelectedShapes([]);
    setMinCarat("");
    setMaxCarat("");
    setMinPrice("");
    setMaxPrice("");
    setLocation("/gems?view=all");
  };

  const showCollectionsOverview =
    !category &&
    !search &&
    !selectedSapphireColor &&
    !saleOnly &&
    !viewAllProducts;

  const toggleFacet = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, value: string) => {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };

  const handleQuickAddToCart = (gem: Gem) => {
    if (gem.soldOut) return;
    addItem(gem, 1);
    toast({
      title: "Added to cart",
      description: `${gem.name} has been added to your cart.`,
    });
  };

  const pageTitle = selectedSapphireColor
    ? `${selectedSapphireColor.charAt(0).toUpperCase() + selectedSapphireColor.slice(1)} ${category || "Gemstones"}`
    : category
    ? `${category} Collection`
    : "All Gemstones";

  const filters = (
    <div className="space-y-6">
      {/* Carat Weight */}
      <div className="border-b border-border pb-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-3">
          Carat Weight
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            min="0"
            step="0.01"
            aria-label="Min carat" placeholder="Min ct"
            value={minCarat}
            onChange={(e) => setMinCarat(e.target.value)}
            className="h-9 text-xs"
          />
          <Input
            type="number"
            min="0"
            step="0.01"
            aria-label="Max carat" placeholder="Max ct"
            value={maxCarat}
            onChange={(e) => setMaxCarat(e.target.value)}
            className="h-9 text-xs"
          />
        </div>
      </div>

      {/* Colour */}
      {colorFacets.length > 0 && (
        <div className="border-b border-border pb-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-3">
            Colour
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {colorFacets.map(({ name, count }) => {
              const checked = selectedColors.includes(name);
              return (
                <label
                  key={name}
                  className="flex items-center justify-between text-sm cursor-pointer hover:text-primary"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFacet(selectedColors, setSelectedColors, name)}
                      className="accent-primary rounded"
                    />
                    <span
                      className="w-3 h-3 rounded-full border border-border shrink-0"
                      style={{ backgroundColor: getSwatchColor(name) }}
                    />
                    <span className="truncate">{name}</span>
                  </span>
                  <span className="text-xs text-muted-foreground">({count})</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Shape */}
      {shapeFacets.length > 0 && (
        <div className="border-b border-border pb-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-3">
            Shape
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {shapeFacets.map(({ name, count }) => {
              const checked = selectedShapes.includes(name);
              return (
                <label
                  key={name}
                  className="flex items-center justify-between text-sm cursor-pointer hover:text-primary"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFacet(selectedShapes, setSelectedShapes, name)}
                      className="accent-primary rounded"
                    />
                    <span className="truncate">{name}</span>
                  </span>
                  <span className="text-xs text-muted-foreground">({count})</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Price */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-3">
          Price ({currency})
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            min="0"
            aria-label="Min price" placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="h-9 text-xs"
          />
          <Input
            type="number"
            min="0"
            aria-label="Max price" placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="h-9 text-xs"
          />
        </div>
      </div>
    </div>
  );

  const colourLinks = [...COLOR_FILTERS.slice(0, 8), { label: "Star", colorKey: "star", swatch: "#8994bd" }];
  if (showCollectionsOverview) return (
    <div className="mx-auto max-w-[1360px] px-5 py-9 md:px-12 md:py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-5">
        <h1 className="text-4xl text-primary md:text-6xl">Gemstone collections</h1>
        <Link className="flex items-center gap-5 bg-primary px-6 py-3 text-sm font-semibold text-white" href="/gems?view=all">Shop all gemstones <ArrowRight size={16}/></Link>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 md:gap-7">
        {COLLECTION_TILES.map(tile =>
          <Link key={tile.name} href={tile.href} className="group">
            <div className="aspect-[5/4] overflow-hidden bg-muted md:aspect-[1.55]">
              <StoreImage sizes="(min-width: 1024px) 32vw, (min-width: 640px) 50vw, 100vw" loading="lazy" src={tile.image} alt="" className="size-full object-cover motion-safe:transition-transform duration-500 group-hover:scale-105"/>
            </div>
            <span className="mt-3 flex items-center justify-between font-serif text-xl font-semibold text-primary sm:text-3xl">{tile.name}<ArrowRight size={17}/></span>
          </Link>)}
      </div>
      <section className="mt-10 border-t pt-7">
        <h2 className="mb-4 text-3xl text-primary">Explore sapphires</h2>
        <div className="flex flex-wrap gap-2">
          {colourLinks.map(c => <Link key={c.colorKey} className="flex items-center gap-2 border bg-white px-3 py-2 text-sm hover:border-primary" href={"/gems?category=Sapphire&color="+c.colorKey}>
            <span className="size-3 rounded-full" style={{background:c.swatch}}/>{c.label}
          </Link>)}
        </div>
        <Link className="mt-6 inline-flex items-center gap-2 font-semibold text-primary underline underline-offset-4" href="/gems?sale=true">Special offers <ArrowRight size={16}/></Link>
      </section>
    </div>
  );

  const choices = Array.from(new Set([...COLLECTION_TILES.map(t=>t.name), ...(categories ?? []).map(c=>c.name), category].filter(Boolean)));
  const applied = [...selectedColors,...selectedShapes,minCarat,maxCarat,minPrice,maxPrice].filter(Boolean).length;
  const clearFacets = () => { setSelectedColors([]); setSelectedShapes([]); };
  return (
    <div className="mx-auto min-h-screen max-w-[1512px] px-4 py-6 md:px-10 md:py-9">
      <div className="flex justify-between"><Link href="/gems" className="text-sm text-primary hover:underline">← Collections</Link><button onClick={clearAllFilters} className="text-xs underline underline-offset-4">Clear all</button></div>
      <div className="mt-3 mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl text-primary md:text-5xl">{saleOnly && !category ? "Special offers" : pageTitle}</h1>
        <div className="relative w-full sm:w-80">
          <Search size={17} className="absolute left-3 top-3 text-primary"/>
          <Input type="search" aria-label="Search collection" placeholder="Search by name, type or colour" className="h-11 bg-white pl-10" value={search} onChange={e=>{setSearch(e.target.value);clearFacets();}}/>
        </div>
      </div>
      <div className="mb-6 flex flex-wrap items-center gap-2 border-y py-3">
        <Select value={category||"all"} onValueChange={v=>{setCategory(v==="all"?"":v);setSelectedSapphireColor("");clearFacets();}}>
          <SelectTrigger aria-label="Gemstone type" className="h-10 min-w-36 flex-1 bg-white sm:max-w-52"><SelectValue/></SelectTrigger>
          <SelectContent><SelectItem value="all">All gemstones</SelectItem>
            {choices.map(name=><SelectItem key={name} value={name}>{name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button className="h-10 px-2 max-[370px]:[&_svg]:hidden" variant={saleOnly?"default":"outline"} aria-pressed={saleOnly} onClick={()=>setSaleOnly(!saleOnly)}><Tag size={16}/>Offers</Button>
        <Button className="h-10 px-2 max-[370px]:[&_svg]:hidden lg:hidden" variant="outline" aria-expanded={showMobileFilters} onClick={()=>setShowMobileFilters(!showMobileFilters)}><SlidersHorizontal size={16}/>Filters {applied || ""}</Button>

        <div className="ml-auto flex w-full items-center justify-end gap-1 sm:w-auto">
          <span className="mr-auto text-sm sm:mr-3" aria-live="polite">{isLoading ? "Loading…" : isError ? "" : filteredGems.length + (filteredGems.length===1?" stone":" stones")}</span>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger aria-label="Sort by" className="mr-1 h-10 w-36 bg-white text-xs"><SelectValue/></SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem><SelectItem value="popular">Best selling</SelectItem>
              <SelectItem value="price_asc">Price: low to high</SelectItem><SelectItem value="price_desc">Price: high to low</SelectItem>
            </SelectContent>
          </Select>
          {(["grid","list"] as const).map(mode=><Button key={mode} size="icon" aria-label={mode==="grid"?"Grid view":"List view"} aria-pressed={viewMode===mode} variant={viewMode===mode?"default":"ghost"} onClick={()=>setViewMode(mode)}>{mode==="grid"?<LayoutGrid/>:<List/>}</Button>)}
        </div>
      </div>
      <div className="flex flex-col items-start gap-6 lg:flex-row lg:gap-9">
        <aside className={(showMobileFilters?"block":"hidden")+" w-full shrink-0 border bg-white p-4 lg:block lg:w-56 xl:w-64"}>
          <div className="mb-5 flex items-center justify-between border-b pb-4">
            <h2 className="text-2xl text-primary">Filters</h2>
            <button aria-label="Close filters" className="lg:hidden" onClick={()=>setShowMobileFilters(false)}><X size={18}/></button>
          </div>
          {filters}
          <Button className="mt-5 w-full lg:hidden" onClick={()=>setShowMobileFilters(false)}>Show results</Button>
        </aside>
        <div className="w-full min-w-0 flex-1">
          {(!category || category==="Sapphire" || selectedSapphireColor) && <div className="mb-5 flex flex-wrap gap-1.5">
            {(category==="Sapphire"?colourLinks:COLOR_FILTERS).map(c=>
              <button key={c.colorKey} aria-pressed={sapphireKey===c.colorKey} onClick={()=>{handleSelectColorFilter(c.colorKey);clearFacets();}}
                className="flex items-center gap-1.5 rounded-full border bg-white px-3 py-2 text-xs font-medium hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-white">
                <span className="size-3 rounded-full border border-black/10" style={{background:c.swatch}}/>{c.label}
              </button>)}
          </div>}
          {isLoading ? <div className="grid grid-cols-2 gap-4 md:grid-cols-3">{[1,2,3].map(i=><Skeleton key={i} className="aspect-square"/>)}</div>
            : isError ? <div className="py-12 text-center">Could not load gemstones. <button className="underline" onClick={()=>refetch()}>Try again</button></div>
            : !filteredGems.length ? <div className="py-16 text-center"><h2 className="mb-4 text-3xl">No matching gemstones</h2><Button onClick={clearAllFilters}>Clear all filters</Button></div>
            : <div className={viewMode==="grid"?"grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3":"grid gap-4"}>
                {filteredGems.map(gem=><GemCard key={gem.id} gem={gem} list={viewMode==="list"} onAdd={()=>handleQuickAddToCart(gem)}/>)}
              </div>}
        </div>
      </div>
    </div>
  );
}
