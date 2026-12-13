import React, { useMemo, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { useListGems, useGetGemCategories, Gem } from "@/api-client";
import { GemCard } from "@/components/shared/GemCard";
import { useCart } from "@/context/CartContext";
import { useFormatCurrency } from "@/hooks/useFormatCurrency";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Search,
  Tag,
  LayoutGrid,
  List,
  SlidersHorizontal,
  ShoppingBag,
  Eye,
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
  {
    name: "Blue Sapphires",
    href: "/gems?category=Sapphire&color=blue",
    image: "/images/sapphire.png",
  },
  {
    name: "Green Sapphire",
    href: "/gems?category=Sapphire&color=green",
    image: "/images/emerald.png",
  },
  {
    name: "Yellow Sapphire",
    href: "/gems?category=Sapphire&color=yellow",
    image: "https://images.unsplash.com/photo-1611085583191-a3b181a88401?auto=format&fit=crop&q=80&w=600",
  },
  {
    name: "Pink Sapphire",
    href: "/gems?category=Sapphire&color=pink",
    image: "/images/spinel.png",
  },
  {
    name: "Padparadscha",
    href: "/gems?category=Sapphire&color=padparadscha",
    image: "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&q=80&w=600",
  },
  {
    name: "Teal Sapphire",
    href: "/gems?category=Sapphire&color=teal",
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=600",
  },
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
  {
    name: "Special Offers",
    href: "/gems?sale=true",
    image: "/images/banner2.png",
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
  const initialViewAll = searchParams.get("view") === "all";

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
  const formatCurrency = useFormatCurrency();
  const { toast } = useToast();

  React.useEffect(() => {
    const params = new URLSearchParams(queryString);
    setCategory(params.get("category") || "");
    setSearch(params.get("search") || "");
    setSelectedSapphireColor(params.get("color") || "");
    setSaleOnly(params.get("sale") === "true");
    setViewAllProducts(params.get("view") === "all");
    setSelectedColors([]);
    setSelectedShapes([]);
  }, [location, queryString]);

  // Sapphire menu links use color keys for catalog subcategories, not shade descriptions.
  const sapphireKey = selectedSapphireColor.trim().toLowerCase();
  const sapphireCategory = category.toLowerCase() === "sapphire" &&
    ["blue", "green", "yellow", "pink", "teal", "white", "star", "padparadscha"].includes(sapphireKey)
    ? sapphireKey[0].toUpperCase() + sapphireKey.slice(1) + " Sapphire"
    : "";

  const { data, isLoading } = useListGems({
    category: sapphireCategory || category || undefined,
    search: search || undefined,
    sortBy: sortBy !== "newest" ? sortBy : undefined,
    page: 1,
    limit: 100,
  });

  const { data: categories } = useGetGemCategories();

  const allLoadedGems = useMemo(() => {
    const gems = data?.gems || [];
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
    return allLoadedGems.filter((g) => {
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

      const effectivePrice = g.discountedPrice ?? g.price;
      if (minPrice && effectivePrice < Number(minPrice)) return false;
      if (maxPrice && effectivePrice > Number(maxPrice)) return false;

      return true;
    });
  }, [
    allLoadedGems,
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
    setViewAllProducts(false);
    setSelectedColors([]);
    setSelectedShapes([]);
    setMinCarat("");
    setMaxCarat("");
    setMinPrice("");
    setMaxPrice("");
    setLocation("/gems");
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
    addItem({
      gemId: gem.id,
      name: gem.name,
      price: gem.discountedPrice ?? gem.price,
      quantity: 1,
      image: gem.images?.[0] || "",
    });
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

  const FilterSidebarContent = () => (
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
            step="0.1"
            placeholder="Min ct"
            value={minCarat}
            onChange={(e) => setMinCarat(e.target.value)}
            className="h-9 text-xs"
          />
          <Input
            type="number"
            min="0"
            step="0.1"
            placeholder="Max ct"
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
          Price
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="h-9 text-xs"
          />
          <Input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="h-9 text-xs"
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background py-10">
      <div className="container mx-auto px-4">
        {showCollectionsOverview ? (
          <>
            <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-3">
                  Gemstone Collections
                </h1>
                <p className="text-muted-foreground text-base md:text-lg">
                  Select a gemstone collection below to explore our curated stones.
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => setLocation("/gems?view=all")}
                className="shrink-0"
              >
                View All Individual Gemstones
              </Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {COLLECTION_TILES.map((tile) => (
                <Link key={tile.name} href={tile.href} className="group block">
                  <div className="relative aspect-square rounded-md overflow-hidden border border-border bg-muted shadow-sm">
                    <img
                      src={tile.image}
                      alt={tile.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/35 group-hover:bg-black/45 transition-colors flex items-center justify-center p-4">
                      <h2 className="font-serif italic text-xl sm:text-2xl font-bold text-white text-center drop-shadow-md">
                        {tile.name}
                      </h2>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        ) : (
          <>
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs text-primary hover:underline mb-2 inline-block"
            >
              ← Back to All Collections
            </button>
            <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-3">
              {pageTitle}
            </h1>
            <p className="text-muted-foreground text-base md:text-lg">
              Explore our curated selection of natural Sri Lankan gemstones.
            </p>
          </div>
        </div>

        {/* Universal Color Filter Strip */}
        <div className="mb-8 p-4 sm:p-5 rounded-xl bg-muted/30 border border-border">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-serif text-lg font-semibold text-foreground">
              Color
            </h2>
            {selectedSapphireColor && (
              <button
                type="button"
                onClick={() => setSelectedSapphireColor("")}
                className="text-xs text-primary hover:underline flex items-center gap-1"
              >
                <X className="h-3.5 w-3.5" /> Clear Color
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2.5">
            {COLOR_FILTERS.map((item) => {
              const isSelected =
                selectedSapphireColor.toLowerCase() === item.colorKey.toLowerCase();
              return (
                <button
                  key={item.colorKey}
                  type="button"
                  onClick={() => handleSelectColorFilter(item.colorKey)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg border text-left transition-all ${
                    isSelected
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "bg-card hover:bg-muted border-border text-foreground"
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15 shadow-inner"
                    style={{ backgroundColor: item.swatch }}
                  />
                  <span className="text-xs font-medium leading-tight">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search & Top Filters */}
        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <form onSubmit={(e) => e.preventDefault()} className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search by name, type, or color..."
              className="pl-9 h-11 text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>

          <div className="flex flex-wrap gap-2.5">
            <Button
              type="button"
              variant={saleOnly ? "default" : "outline"}
              className={`h-11 px-4 ${saleOnly ? "bg-red-600 hover:bg-red-700 text-white" : ""}`}
              onClick={() => setSaleOnly(!saleOnly)}
            >
              <Tag className="h-4 w-4 mr-2" />
              Special Offers
            </Button>

            <Select
              value={category || "all"}
              onValueChange={(val) => {
                setCategory(val === "all" ? "" : val);
                if (val !== "Sapphire") setSelectedSapphireColor("");
              }}
            >
              <SelectTrigger className="w-[170px] h-11">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {category && !categories?.some(cat => cat.name === category) && (
                  <SelectItem value={category}>{category}</SelectItem>
                )}
                {Array.isArray(categories) &&
                  categories.map((cat) => (
                    <SelectItem key={cat.name} value={cat.name}>
                      {cat.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>

            <Button
              type="button"
              variant="outline"
              className="h-11 px-3 lg:hidden"
              onClick={() => setShowMobileFilters(!showMobileFilters)}
            >
              <SlidersHorizontal className="h-4 w-4 mr-1.5" /> Filters
            </Button>

            <Button variant="outline" className="h-11 px-4" onClick={clearAllFilters}>
              Clear
            </Button>
          </div>
        </div>

        {/* Main Content: Sidebar + Products */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-64 shrink-0">
            <div className="bg-card border border-border rounded-xl p-5 sticky top-24">
              <FilterSidebarContent />
            </div>
          </aside>

          {/* Mobile Collapsible Filters */}
          {showMobileFilters && (
            <div className="lg:hidden bg-card border border-border rounded-xl p-5">
              <FilterSidebarContent />
            </div>
          )}

          {/* Product Area */}
          <div className="flex-1 min-w-0">
            {/* Toolbar: View As | Count | Sort By */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-6 border-b border-border text-sm">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground text-xs uppercase tracking-wider">
                  View As
                </span>
                <Button
                  type="button"
                  size="icon"
                  variant={viewMode === "grid" ? "default" : "outline"}
                  className="h-8 w-8"
                  onClick={() => setViewMode("grid")}
                  aria-label="Grid view"
                >
                  <LayoutGrid className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant={viewMode === "list" ? "default" : "outline"}
                  className="h-8 w-8"
                  onClick={() => setViewMode("list")}
                  aria-label="List view"
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>

              <span className="text-muted-foreground font-medium">
                {filteredGems.length} {filteredGems.length === 1 ? "product" : "products"}
              </span>

              <div className="flex items-center gap-2">
                <span className="text-muted-foreground text-xs uppercase tracking-wider">
                  Sort By:
                </span>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[165px] h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="popular">Best Selling</SelectItem>
                    <SelectItem value="price_asc">Price: Low to High</SelectItem>
                    <SelectItem value="price_desc">Price: High to Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array(6)
                  .fill(0)
                  .map((_, i) => (
                    <div key={i} className="space-y-4">
                      <Skeleton className="w-full aspect-square" />
                      <Skeleton className="h-4 w-1/3 mx-auto" />
                      <Skeleton className="h-6 w-3/4 mx-auto" />
                    </div>
                  ))}
              </div>
            ) : filteredGems.length === 0 ? (
              <div className="text-center py-20 bg-muted/30 border border-dashed rounded-xl">
                <h3 className="font-serif text-2xl font-medium mb-2">No gemstones found</h3>
                <p className="text-muted-foreground mb-6">
                  Try adjusting your color, carat, shape, or search filters.
                </p>
                <Button onClick={clearAllFilters}>Clear All Filters</Button>
              </div>
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-6">
                {filteredGems.map((gem) => (
                  <GemCard key={gem.id} gem={gem} />
                ))}
              </div>
            ) : (
              /* List View matching reference 3rd image */
              <div className="divide-y divide-border border border-border rounded-xl bg-card overflow-hidden">
                {filteredGems.map((gem) => (
                  <div
                    key={gem.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center gap-5 hover:bg-muted/20 transition-colors"
                  >
                    <Link href={`/gems/${gem.id}`} className="shrink-0">
                      <div className="w-full sm:w-40 aspect-square rounded-lg overflow-hidden bg-muted border border-border">
                        {gem.images?.[0] ? (
                          <img
                            src={gem.images[0]}
                            alt={gem.name}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                            No Image
                          </div>
                        )}
                      </div>
                    </Link>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <Link href={`/gems/${gem.id}`}>
                        <h3 className="font-serif text-xl font-semibold text-foreground hover:text-primary transition-colors">
                          {gem.name}
                        </h3>
                      </Link>
                      <p className="text-xs uppercase tracking-widest text-muted-foreground">
                        {gem.country || "Sri Lanka"}
                        {gem.weight ? ` • ${gem.weight}` : ""}
                        {gem.shapeAndCut ? ` • ${gem.shapeAndCut}` : ""}
                      </p>

                      <div className="flex items-center gap-2.5 pt-1">
                        {gem.discountedPrice && gem.discountedPrice < gem.price ? (
                          <>
                            <span className="text-sm text-muted-foreground line-through">
                              {formatCurrency(gem.price)}
                            </span>
                            <span className="text-lg font-bold text-red-600 dark:text-red-400">
                              {formatCurrency(gem.discountedPrice)}
                            </span>
                            <Badge className="bg-red-600 text-white text-[10px]">
                              {Math.round((1 - gem.discountedPrice / gem.price) * 100)}% OFF
                            </Badge>
                          </>
                        ) : (
                          <span className="text-lg font-bold text-foreground">
                            {formatCurrency(gem.price)}
                          </span>
                        )}
                      </div>

                      {gem.colour && (
                        <div className="flex items-center gap-2 pt-1">
                          <span
                            className="w-4 h-4 rounded-full border border-border"
                            style={{ backgroundColor: getSwatchColor(gem.colour) }}
                            title={gem.colour}
                          />
                          <span className="text-xs text-muted-foreground">{gem.colour}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex sm:flex-col gap-2.5 sm:w-40 shrink-0">
                      <Button
                        type="button"
                        disabled={gem.soldOut}
                        onClick={() => handleQuickAddToCart(gem)}
                        className="flex-1 rounded-full"
                      >
                        <ShoppingBag className="h-4 w-4 mr-2" />
                        {gem.soldOut ? "Sold Out" : "Add to cart"}
                      </Button>
                      <Button asChild variant="outline" className="flex-1 rounded-full">
                        <Link href={`/gems/${gem.id}`}>
                          <Eye className="h-4 w-4 mr-2" />
                          Quick view
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
          </>
        )}
      </div>
    </div>
  );
}
