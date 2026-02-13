import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Navbar } from "@/components/Navbar";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, Share2, Mail, Copy } from "lucide-react";
import { format } from "date-fns";
import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

// Custom icons
const WhatsAppIcon = () => (
  <img
    src="https://cdn-icons-png.flaticon.com/512/733/733585.png"
    className="h-4 w-4 mr-2"
  />
);

const FacebookIcon = () => (
  <img
    src="https://cdn-icons-png.flaticon.com/512/733/733547.png"
    className="h-4 w-4 mr-2"
  />
);

const InstagramIcon = () => (
  <img
    src="https://cdn-icons-png.flaticon.com/512/2111/2111463.png"
    className="h-4 w-4 mr-2"
  />
);

const BLOG_CATEGORIES = [
  "All",
  "Ayurveda Basic",
  "Diet and Nutrition",
  "Herbs and medicine",
  "Disease and Tretment",
  "Healthy lifestyle",
  "Products reviews",
];

const Blog = () => {
  const navigate = useNavigate();

  const { data: blogs, isLoading } = useQuery({
    queryKey: ["blogs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blogs")
        .select("*")
        .eq("is_published", true)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [shareOpen, setShareOpen] = useState<any>(null);

  const shareRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!shareOpen) return;

      if (shareRef.current && !shareRef.current.contains(event.target as Node)) {
        setShareOpen(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [shareOpen]);

  const filteredBlogs =
    selectedCategory === "All"
      ? blogs || []
      : (blogs || []).filter((b: any) => b.category === selectedCategory);

  // SHARE FUNCTIONS — same logic
  const copyLink = (blog: any) => {
    const link = `${window.location.origin}/blog/${blog.id}`;
    navigator.clipboard.writeText(link);
    toast.success("🔗 Link copied!");
  };

  const shareToWhatsApp = (blog: any) => {
    const link = `${window.location.origin}/blog/${blog.id}`;
    const text = `${blog.title}\n${link}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`);
    toast.success("Shared to WhatsApp!");
  };

  const shareToFacebook = (blog: any) => {
    const link = `${window.location.origin}/blog/${blog.id}`;
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${link}`);
    toast.success("Shared to Facebook!");
  };

  const shareToInstagram = (blog: any) => {
    const link = `${window.location.origin}/blog/${blog.id}`;
    toast.warning("Instagram browser sharing not supported — link copied!");
    navigator.clipboard.writeText(`${blog.title}\n${link}`);
  };

  const shareToEmail = (blog: any) => {
    const link = `${window.location.origin}/blog/${blog.id}`;
    const subject = encodeURIComponent(blog.title);
    const body = encodeURIComponent(`${blog.title}\n\nRead here:\n${link}`);
    window.open(`mailto:?subject=${subject}&body=${body}`);
    toast.success("Email app opened!");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-emerald-50/50">
      <Navbar />

      <div className="container mx-auto px-4 py-10">

        {/* HEADER */}
        <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="animate-fade-in">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-200/70 px-4 py-1 text-xs font-medium text-emerald-900 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
              Ayurveda • Lifestyle • Wellness
            </div>

            <h1 className="mt-4 text-4xl font-bold tracking-tight text-emerald-900">
              Explore Our Wellness Blog
            </h1>

            <p className="mt-2 text-sm text-muted-foreground max-w-xl">
              Read powerful insights from Ayurveda, Yoga, diet, herbs and ancient wellness traditions.
            </p>
          </div>

          <div className="rounded-2xl border bg-white shadow-lg backdrop-blur px-5 py-4 text-sm max-w-xs hover:shadow-xl transition">
            <p className="font-semibold text-foreground">New to Ayurveda Blogs?</p>
            <p className="mt-1 text-muted-foreground">
              Start with basic fundamentals and slowly explore deeper topics.
            </p>
          </div>
        </div>

        {/* CATEGORY FILTER */}
        <div className="mb-8">
          <p className="mb-3 text-xs uppercase tracking-wide text-muted-foreground">
            Browse by category
          </p>

          <div className="relative -mx-2 overflow-x-auto pb-2">
            <div className="flex flex-nowrap gap-2 px-2">
              {BLOG_CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat;

                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={
                      "rounded-full text-xs md:text-sm px-4 py-1 whitespace-nowrap border transition-all " +
                      (isActive
                        ? "shadow-sm bg-emerald-600 text-white border-emerald-600"
                        : "bg-white/70 hover:bg-white text-muted-foreground backdrop-blur")
                    }
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* LOADING */}
        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="overflow-hidden rounded-2xl border shadow-sm animate-pulse bg-white">
                <Skeleton className="h-48 w-full" />
                <CardHeader className="space-y-3">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/3" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-2/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredBlogs.length ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredBlogs.map((blog: any) => {
              let media: any[] = [];
              try {
                media = Array.isArray(blog.media)
                  ? blog.media
                  : JSON.parse(blog.media || "[]");
              } catch {}

              const images = media.filter((m) => m.type === "image");
              const videos = media.filter((m) => m.type === "video");
              const audios = media.filter((m) => m.type === "audio");

              const coverImage = images[0]?.url || blog.image_url || null;

              // 🔥 CLEAN TEXT & 150 CHAR PREVIEW
              const rawText = ((blog.excerpt || blog.content) || "").replace(
                /<[^>]+>/g,
                ""
              );
              const previewText =
                rawText.length > 150 ? rawText.substring(0, 150) : rawText;

              return (
                <Card
                  key={blog.id}
                  onClick={() => navigate(`/blog/${blog.id}`)}
                  className="relative overflow-hidden rounded-2xl border bg-white shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex flex-col cursor-pointer"
                >
                  {/* COVER IMAGE */}
                  {coverImage && (
                    <div className="relative h-48 w-full overflow-hidden">
                      <img
                        src={coverImage}
                        className="h-full w-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                      <span className="absolute top-3 left-3 inline-flex items-center rounded-full bg-black/60 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                        {blog.category || "Ayurveda"}
                      </span>
                    </div>
                  )}

                  <CardHeader className="space-y-3 pb-3">
                    <CardTitle className="text-lg font-semibold text-gray-900 leading-snug">
                      {blog.title}
                    </CardTitle>

                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      {format(new Date(blog.created_at), "MMMM d, yyyy")}
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4 pb-5 flex-1 flex flex-col">
                    {/* 🔥 150 CHAR PREVIEW + SEE MORE INLINE */}
                    <p className="text-sm text-muted-foreground">
                      {previewText}
                      {rawText.length > 150 && "... "}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/blog/${blog.id}`);
                        }}
                        className="text-emerald-700 font-semibold hover:underline inline-flex items-center"
                      >
                        See More
                      </button>
                    </p>

                    {/* SHARE AREA */}
                    <div className="mt-4" ref={shareOpen === blog.id ? shareRef : null}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setShareOpen(shareOpen === blog.id ? null : blog.id);
                        }}
                        className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:underline"
                      >
                        <Share2 className="h-4 w-4" />
                        Share this post
                      </button>

                      {shareOpen === blog.id && (
                        <div className="mt-2 rounded-xl border bg-white shadow-lg p-3 flex flex-col gap-2 text-sm animate-fade-in">
                          <button
                            className="flex items-center hover:bg-emerald-50 rounded-md px-2 py-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              shareToWhatsApp(blog);
                            }}
                          >
                            <WhatsAppIcon /> WhatsApp
                          </button>

                          <button
                            className="flex items-center hover:bg-emerald-50 rounded-md px-2 py-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              shareToFacebook(blog);
                            }}
                          >
                            <FacebookIcon /> Facebook
                          </button>

                          <button
                            className="flex items-center hover:bg-emerald-50 rounded-md px-2 py-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              shareToInstagram(blog);
                            }}
                          >
                            <InstagramIcon /> Instagram
                          </button>

                          <button
                            className="flex items-center hover:bg-emerald-50 rounded-md px-2 py-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              shareToEmail(blog);
                            }}
                          >
                            <Mail className="h-4 w-4 mr-2" /> Email
                          </button>

                          <button
                            className="flex items-center hover:bg-emerald-50 rounded-md px-2 py-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              copyLink(blog);
                            }}
                          >
                            <Copy className="h-4 w-4 mr-2" /> Copy Link
                          </button>
                        </div>
                      )}
                    </div>

                    {/* MEDIA SECTION */}
                    <div className="space-y-3 pt-3">
                      {videos[0] && (
                        <div className="rounded-xl overflow-hidden border bg-black/5">
                          <video controls src={videos[0].url} className="w-full max-h-60" />
                        </div>
                      )}

                      {audios[0] && (
                        <div className="rounded-xl border bg-muted/40 px-3 py-2">
                          <audio controls className="w-full">
                            <source src={audios[0].url} />
                          </audio>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16 rounded-3xl border border-dashed bg-white/70 shadow-lg">
            <p className="text-lg font-semibold text-foreground mb-2">
              No blogs available yet.
            </p>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Once posts are published, you will see Ayurveda basics, diet tips,
              and herbal insights here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Blog;
