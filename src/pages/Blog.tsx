import React, { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { BlogPost, fetchPublishedBlogs } from "@/lib/blogsApi";
import { BookOpen, Calendar, Clock, ArrowRight, ChevronLeft, ChevronRight, Images } from "lucide-react";

const FALLBACK_POSTS: BlogPost[] = [
  {
    id: "1",
    title: "Ceylon Sapphires: Why Sri Lankan Gems are the World's Most Coveted",
    category: "Gemology & Origins",
    date: "October 14, 2026",
    readTime: "5 min read",
    excerpt: "From King Solomon's court to the British Royal Family, discover why Ceylon sapphires hold an unrivaled status among international gem connoisseurs.",
    content: "Sri Lanka, historically known as Ceylon, has yielded the finest sapphires on Earth for more than two millennia. From the alluvial gem gravels of Ratnapura to the highland deposits of Elahera, Ceylon sapphires are celebrated for their velvety cornflower and royal blue hues, natural brilliance, and ethical artisanal mining heritage.",
    images: ["https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=800"],
    slug: "ceylon-sapphires-heritage",
    isPublished: true,
  },
  {
    id: "2",
    title: "The Mystery of the Padparadscha: The King of Sapphires",
    category: "Rare Gems",
    date: "November 2, 2026",
    readTime: "7 min read",
    excerpt: "Named after the Sinhalese word for 'lotus blossom', the delicate marriage of pink and orange makes Padparadscha the most sought-after collector's jewel.",
    content: "Among all fancy-colored corundum varieties, none commands the reverence of a genuine Padparadscha sapphire. Balancing sunset orange and delicate lotus pink in perfect harmony, authentic unheated specimens from Sri Lanka represent the pinnacle of rarity for collectors worldwide.",
    images: ["https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&q=80&w=800"],
    slug: "mystery-of-padparadscha",
    isPublished: true,
  },
  {
    id: "3",
    title: "Unheated vs. Heated: What You Must Know Before Investing",
    category: "Buyer's Guide",
    date: "November 9, 2026",
    readTime: "6 min read",
    excerpt: "Learn how thermal enhancement impacts pricing, certification authenticity, and long-term resale value for investment-grade natural corundum.",
    content: "Gentle thermal enhancement is a centuries-old, accepted trade practice that clarifies natural silk and deepens color in sapphires and rubies. However, completely unheated gemstones of fine clarity and saturation remain exponentially rarer and command a substantial premium in international auction and collector markets.",
    images: ["https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&q=80&w=800"],
    slug: "unheated-vs-heated-gemstones",
    isPublished: true,
  },
  {
    id: "4",
    title: "Alexandrite Chrysoberyl: Emerald by Day, Ruby by Night",
    category: "Collector's Corner",
    date: "November 11, 2026",
    readTime: "4 min read",
    excerpt: "An optical marvel: explore how trace chromium within the chrysoberyl crystal lattice creates dramatic color-change shifts under varying light temperatures.",
    content: "Alexandrite is one of nature's rarest optical phenomena. Under daylight or cool fluorescent illumination, trace chromium ions reflect vibrant bluish-green tones; under warm incandescent candlelight, the same stone transforms into a rich raspberry-red treasure.",
    images: ["https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?auto=format&fit=crop&q=80&w=800"],
    slug: "alexandrite-optical-marvel",
    isPublished: true,
  },
];

export default function Blog() {
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const { data: apiPosts, isLoading, isError } = useQuery({
    queryKey: ["public", "blogs"],
    queryFn: fetchPublishedBlogs,
    retry: false,
  });

  const posts = isError ? FALLBACK_POSTS : apiPosts ?? [];

  const openStory = (post: BlogPost) => {
    setSelectedPost(post);
    setActiveImageIndex(0);
  };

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
        {isLoading ? (
          <div className="grid md:grid-cols-2 gap-8">
            {Array(4)
              .fill(0)
              .map((_, i) => (
                <Skeleton key={i} className="h-[420px] rounded-xl" />
              ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-50" />
            <p className="text-lg font-medium text-foreground">No published stories yet</p>
            <p className="text-sm mt-1">Check back soon for new articles from our gemologists.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-8">
            {posts.map((post) => {
              const coverImage =
                post.images?.[0] ||
                "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=800";
              const totalImages = post.images?.length || 0;

              return (
                <Card
                  key={post.id}
                  className="bg-card border-border overflow-hidden hover:shadow-xl transition-all duration-300 group flex flex-col justify-between"
                >
                  <div>
                    <div
                      className="relative aspect-[16/9] overflow-hidden cursor-pointer"
                      onClick={() => openStory(post)}
                    >
                      <img
                        src={coverImage}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-4 left-4 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full shadow-md">
                        {post.category}
                      </span>
                      {totalImages > 1 && (
                        <span className="absolute bottom-3 right-3 bg-black/70 text-white text-xs px-2.5 py-1 rounded-full flex items-center gap-1.5">
                          <Images className="h-3.5 w-3.5" />
                          {totalImages} photos
                        </span>
                      )}
                    </div>
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {post.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {post.readTime}
                        </span>
                      </div>
                      <h3
                        onClick={() => openStory(post)}
                        className="font-serif text-2xl font-bold text-foreground group-hover:text-primary transition-colors mb-3 leading-snug cursor-pointer"
                      >
                        {post.title}
                      </h3>
                      <p className="text-muted-foreground text-sm line-clamp-3 leading-relaxed">
                        {post.excerpt}
                      </p>
                    </CardContent>
                  </div>
                  <div className="p-6 pt-0">
                    <Button
                      variant="ghost"
                      onClick={() => openStory(post)}
                      className="p-0 text-primary hover:text-primary/80 font-medium flex items-center gap-2 group-hover:translate-x-1 transition-transform"
                    >
                      Read Story & Explore Gems <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Story Reader Dialog with Multi-Image Gallery */}
      <Dialog open={!!selectedPost} onOpenChange={(open) => !open && setSelectedPost(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedPost && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3 text-xs text-muted-foreground mb-2">
                  <span className="bg-primary text-primary-foreground font-semibold px-2.5 py-0.5 rounded-full">
                    {selectedPost.category}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {selectedPost.date}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {selectedPost.readTime}
                  </span>
                </div>
                <DialogTitle className="font-serif text-2xl md:text-3xl font-bold leading-snug">
                  {selectedPost.title}
                </DialogTitle>
              </DialogHeader>

              {selectedPost.images && selectedPost.images.length > 0 && (
                <div className="space-y-3 mt-2">
                  <div className="relative aspect-[16/9] rounded-lg overflow-hidden bg-muted border border-border">
                    <img
                      src={selectedPost.images[activeImageIndex] || selectedPost.images[0]}
                      alt={selectedPost.title}
                      className="w-full h-full object-cover"
                    />
                    {selectedPost.images.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveImageIndex((i) =>
                              i === 0 ? selectedPost.images.length - 1 : i - 1
                            )
                          }
                          className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white rounded-full p-2 transition-colors"
                          aria-label="Previous image"
                        >
                          <ChevronLeft className="h-5 w-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveImageIndex((i) =>
                              i === selectedPost.images.length - 1 ? 0 : i + 1
                            )
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white rounded-full p-2 transition-colors"
                          aria-label="Next image"
                        >
                          <ChevronRight className="h-5 w-5" />
                        </button>
                        <span className="absolute bottom-3 right-3 bg-black/70 text-white text-xs px-2.5 py-1 rounded-full">
                          {activeImageIndex + 1} / {selectedPost.images.length}
                        </span>
                      </>
                    )}
                  </div>

                  {selectedPost.images.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {selectedPost.images.map((imgUrl, idx) => (
                        <button
                          key={`${imgUrl}-${idx}`}
                          type="button"
                          onClick={() => setActiveImageIndex(idx)}
                          className={`relative w-20 h-14 rounded overflow-hidden border-2 shrink-0 transition-all ${
                            idx === activeImageIndex
                              ? "border-primary opacity-100"
                              : "border-transparent opacity-60 hover:opacity-100"
                          }`}
                        >
                          <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-4 mt-3 text-foreground/90 leading-relaxed whitespace-pre-line">
                <p className="font-medium text-muted-foreground">{selectedPost.excerpt}</p>
                {selectedPost.content && <p>{selectedPost.content}</p>}
              </div>

              <div className="pt-4 mt-2 border-t border-border flex justify-end">
                <Link href="/gems">
                  <Button onClick={() => setSelectedPost(null)}>
                    Explore Our Gems <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
