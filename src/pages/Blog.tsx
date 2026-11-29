import React from "react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Calendar, Clock, ArrowRight } from "lucide-react";

interface BlogPost {
  id: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  excerpt: string;
  image: string;
  slug: string;
}

const POSTS: BlogPost[] = [
  {
    id: "1",
    title: "Ceylon Sapphires: Why Sri Lankan Gems are the World's Most Coveted",
    category: "Gemology & Origins",
    date: "October 14, 2026",
    readTime: "5 min read",
    excerpt: "From King Solomon's court to the British Royal Family, discover why Ceylon sapphires hold an unrivaled status among international gem connoisseurs.",
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=800",
    slug: "ceylon-sapphires-heritage"
  },
  {
    id: "2",
    title: "The Mystery of the Padparadscha: The King of Sapphires",
    category: "Rare Gems",
    date: "November 2, 2026",
    readTime: "7 min read",
    excerpt: "Named after the Sinhalese word for 'lotus blossom', the delicate marriage of pink and orange makes Padparadscha the most sought-after collector's jewel.",
    image: "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&q=80&w=800",
    slug: "mystery-of-padparadscha"
  },
  {
    id: "3",
    title: "Unheated vs. Heated: What You Must Know Before Investing",
    category: "Buyer's Guide",
    date: "November 9, 2026",
    readTime: "6 min read",
    excerpt: "Learn how thermal enhancement impacts pricing, certification authenticity, and long-term resale value for investment-grade natural corundum.",
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&q=80&w=800",
    slug: "unheated-vs-heated-gemstones"
  },
  {
    id: "4",
    title: "Alexandrite Chrysoberyl: Emerald by Day, Ruby by Night",
    category: "Collector's Corner",
    date: "November 11, 2026",
    readTime: "4 min read",
    excerpt: "An optical marvel: explore how trace chromium within the chrysoberyl crystal lattice creates dramatic color-change shifts under varying light temperatures.",
    image: "https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?auto=format&fit=crop&q=80&w=800",
    slug: "alexandrite-optical-marvel"
  }
];

export default function Blog() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="py-20 bg-gradient-to-b from-primary/10 via-background to-background border-b border-border text-center">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/15 text-secondary text-xs font-semibold uppercase tracking-wider mb-4">
            <BookOpen className="h-3.5 w-3.5" />
            <span>The Gemstone Journal</span>
          </div>
          <h1 className="font-serif text-4xl md:text-6xl font-bold text-foreground mb-4 tracking-tight">
            Knowledge, Heritage & Craft
          </h1>
          <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto">
            Insights from our master gemologists on natural gemstone origins, market trends, care, and astrological lore.
          </p>
        </div>
      </section>

      {/* Posts Grid */}
      <section className="py-16 container mx-auto px-4 max-w-6xl">
        <div className="grid md:grid-cols-2 gap-8">
          {POSTS.map((post) => (
            <Card key={post.id} className="bg-card border-border overflow-hidden hover:shadow-xl transition-all duration-300 group flex flex-col justify-between">
              <div>
                <div className="relative aspect-[16/9] overflow-hidden">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-4 left-4 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full shadow-md">
                    {post.category}
                  </span>
                </div>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                    <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{post.date}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{post.readTime}</span>
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-foreground group-hover:text-primary transition-colors mb-3 leading-snug">
                    {post.title}
                  </h3>
                  <p className="text-muted-foreground text-sm line-clamp-3 leading-relaxed">
                    {post.excerpt}
                  </p>
                </CardContent>
              </div>
              <div className="p-6 pt-0">
                <Link href="/gems">
                  <Button variant="ghost" className="p-0 text-primary hover:text-primary/80 font-medium flex items-center gap-2 group-hover:translate-x-1 transition-transform">
                    Read Story & Explore Gems <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
