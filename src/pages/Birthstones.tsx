import React from "react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight } from "lucide-react";

interface BirthstoneInfo {
  month: string;
  stone: string;
  category: string;
  search?: string;
  color: string;
  meaning: string;
  description: string;
  image: string;
}

const BIRTHSTONES: BirthstoneInfo[] = [
  {
    month: "January",
    stone: "Garnet",
    category: "Garnet",
    color: "Deep Burgundy & Pomegranate",
    meaning: "Protection, Vitality & Constancy",
    description: "Symbolizing perpetual friendship and trust, natural garnets carry a fiery glow that has protected travelers for centuries.",
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=600"
  },
  {
    month: "February",
    stone: "Amethyst",
    category: "Amethyst",
    color: "Vibrant Violet & Royal Purple",
    meaning: "Peace, Wisdom & Clarity",
    description: "Revered by ancient royalty, amethyst embodies calm contemplation, clear intuition, and timeless regal grace.",
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=600"
  },
  {
    month: "March",
    stone: "Aquamarine",
    category: "Aquamarine",
    color: "Oceanic Pastel Blue",
    meaning: "Youth, Serenity & Hope",
    description: "Capturing the luminous crystalline hues of tropical oceans, aquamarine has long been the talisman of safe passage.",
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=600"
  },
  {
    month: "April",
    stone: "White Sapphire / Diamond",
    category: "Sapphire",
    search: "White",
    color: "Brilliant Crystalline White",
    meaning: "Purity, Eternal Love & Strength",
    description: "Natural white Ceylon sapphire offers radiant fire and timeless endurance, serving as the supreme emblem of devotion.",
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&q=80&w=600"
  },
  {
    month: "May",
    stone: "Emerald",
    category: "Emerald",
    color: "Verdant Jungle Green",
    meaning: "Rebirth, Prosperity & Foresight",
    description: "Cleopatra’s sacred gem, emerald boasts lush botanical greens reflecting nature’s eternal renewal and wealth.",
    image: "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&q=80&w=600"
  },
  {
    month: "June",
    stone: "Alexandrite / Moonstone",
    category: "Alexandrite",
    color: "Color-Change Teal to Raspberry",
    meaning: "Good Fortune, Transformation & Intuition",
    description: "Emerald by day, ruby by night. Rare Ceylon Alexandrite is nature’s most astonishing optical phenomenon.",
    image: "https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?auto=format&fit=crop&q=80&w=600"
  },
  {
    month: "July",
    stone: "Ruby",
    category: "Ruby",
    color: "Pigeon Blood Crimson",
    meaning: "Passion, Prosperity & Courage",
    description: "Known in Sanskrit as Ratnaraj ('King of Gems'), the natural ruby burns with unmatched inner fire and vitality.",
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=600"
  },
  {
    month: "August",
    stone: "Spinel & Peridot",
    category: "Spinel",
    color: "Electric Hot Pink & Flame Red",
    meaning: "Energy, Renewal & Inspiration",
    description: "Long gracing imperial crowns, vibrant Sri Lankan spinel is beloved by connoisseurs for its untreated brilliance.",
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=600"
  },
  {
    month: "September",
    stone: "Sapphire",
    category: "Sapphire",
    search: "Blue",
    color: "Cornflower & Royal Ceylon Blue",
    meaning: "Truth, Nobility & Spiritual Grace",
    description: "Ceylon Blue Sapphires have adorned monarchs from King Solomon to Princess Diana, famed for mesmerizing cornflower radiance.",
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=600"
  },
  {
    month: "October",
    stone: "Tourmaline & Opal",
    category: "Tourmaline",
    color: "Rainbow Spectrum & Peach",
    meaning: "Creativity, Compassion & Balance",
    description: "Formed in an infinite kaleidoscope of vibrant natural hues, tourmaline inspires poetic artistic expression.",
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&q=80&w=600"
  },
  {
    month: "November",
    stone: "Yellow Sapphire / Topaz",
    category: "Sapphire",
    search: "Yellow",
    color: "Golden Canary & Honey Amber",
    meaning: "Abundance, Joy & Intellectual Clarity",
    description: "Celebrated in Vedic astrology as Jupiter's gem (Pushparaga), golden yellow sapphire attracts fortune and divine blessings.",
    image: "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&q=80&w=600"
  },
  {
    month: "December",
    stone: "Teal Sapphire & Tanzanite",
    category: "Sapphire",
    search: "Teal",
    color: "Peacock Teal & Ocean Indigo",
    meaning: "Success, Wisdom & Serenity",
    description: "Rare parti-colored and teal sapphires from Ceylon blend oceanic green and midnight blue into an ethereal dance.",
    image: "https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?auto=format&fit=crop&q=80&w=600"
  }
];

export default function Birthstones() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="py-20 bg-gradient-to-b from-primary/10 via-background to-background border-b border-border text-center">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/15 text-secondary text-xs font-semibold uppercase tracking-wider mb-4">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Astrological & Heritage Guide</span>
          </div>
          <h1 className="font-serif text-4xl md:text-6xl font-bold text-foreground mb-4 tracking-tight">
            The Birthstone Calendar
          </h1>
          <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto">
            Discover the unique history, spiritual power, and natural beauty associated with your birth month, sourced directly from Ceylon's sacred mines.
          </p>
        </div>
      </section>

      {/* Grid */}
      <section className="py-16 container mx-auto px-4 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {BIRTHSTONES.map((b) => {
            const queryUrl = b.search
              ? `/gems?category=${encodeURIComponent(b.category)}&search=${encodeURIComponent(b.search)}`
              : `/gems?category=${encodeURIComponent(b.category)}`;

            return (
              <Card key={b.month} className="bg-card border-border hover:border-secondary/40 transition-all duration-300 flex flex-col justify-between overflow-hidden group">
                <CardContent className="p-6 space-y-4">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-bold uppercase tracking-wider text-secondary px-2.5 py-1 rounded-full bg-secondary/10">
                      {b.month}
                    </span>
                    <span className="text-xs text-muted-foreground italic">{b.color}</span>
                  </div>

                  <div>
                    <h3 className="font-serif text-2xl font-bold text-foreground group-hover:text-primary transition-colors">
                      {b.stone}
                    </h3>
                    <p className="text-xs font-medium text-primary mt-1">{b.meaning}</p>
                  </div>

                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {b.description}
                  </p>

                  <div className="pt-2">
                    <Link href={queryUrl}>
                      <Button variant="outline" size="sm" className="w-full group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-colors flex items-center justify-center gap-2">
                        Shop {b.stone} <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
