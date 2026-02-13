import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import { useEffect, useState } from "react";

const BlogDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Reading progress bar
  const [scrollProgress, setScrollProgress] = useState(0);
  useEffect(() => {
    const handleScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const progress = window.scrollY / total;
      setScrollProgress(progress * 100);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const { data: blog, isLoading } = useQuery({
    queryKey: ["blog-details", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blogs")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-10 animate-pulse">
          <div className="h-64 bg-muted rounded-xl mb-6" />
          <div className="h-6 bg-muted rounded w-1/2 mb-2" />
          <div className="h-4 bg-muted rounded w-full mb-1" />
          <div className="h-4 bg-muted rounded w-3/4" />
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="text-center py-20">
          <p className="text-xl font-semibold">Blog not found.</p>
          <button
            className="mt-4 text-primary underline"
            onClick={() => navigate("/blog")}
          >
            Back to Blog
          </button>
        </div>
      </div>
    );
  }

  // Parse media
  let media = [];
  try {
    media = Array.isArray(blog.media)
      ? blog.media
      : JSON.parse(blog.media || "[]");
  } catch {}

  const images = media.filter((m) => m.type === "image");
  const videos = media.filter((m) => m.type === "video");
  const audios = media.filter((m) => m.type === "audio");

  return (
    <div className="min-h-screen bg-emerald-50/40">
      <Navbar />

      {/* Reading Progress Bar */}
      <div
        className="fixed top-0 left-0 h-1 bg-emerald-600 z-50 transition-all duration-200"
        style={{ width: `${scrollProgress}%` }}
      />
{/* Header Banner */}
<div className="bg-gradient-to-r from-emerald-700 to-emerald-600 text-white py-12 shadow-lg">
  <div className="w-full max-w-4xl mx-auto px-4">

    <button
      onClick={() => navigate("/blog")}
      className="inline-flex items-center text-sm opacity-90 hover:opacity-100 transition mb-6"
    >
      <ArrowLeft className="w-4 h-4 mr-2" /> Back to Blog
    </button>

    {/* FIXED RESPONSIVE TITLE */}
    <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold leading-tight break-words whitespace-normal">
      {blog.title}
    </h1>

    <div className="flex items-center gap-2 text-sm mt-4 opacity-90">
      <Calendar className="h-4 w-4" />
      {format(new Date(blog.created_at), "MMMM d, yyyy")}
    </div>
  </div>
</div>


{/* MAIN CONTENT WRAPPER (FIXED) */}
<div className="w-full max-w-4xl mx-auto px-3 sm:px-4 py-10 overflow-x-hidden">

  {/* COVER IMAGE */}
  {images[0] && (
    <div className="rounded-2xl overflow-hidden shadow-xl mb-10 w-full">
      <img
        src={images[0].url}
        className="w-full object-cover max-h-[450px]"
      />
    </div>
  )}

  {/* BLOG CONTENT CARD */}
  <Card className="shadow-lg border border-emerald-100 rounded-2xl w-full">
    <CardContent className="pt-8 pb-12 px-4 md:px-10">
      <div
        className="
          prose 
          prose-emerald 
          max-w-none 
          break-words
          prose-headings:font-bold 
          prose-headings:text-emerald-900
          prose-h2:text-2xl md:prose-h2:text-3xl
          prose-h3:text-xl md:prose-h3:text-2xl
          prose-p:leading-relaxed 
          prose-p:text-gray-700
          prose-li:leading-relaxed
          prose-img:rounded-xl 
          prose-img:shadow-md
          whitespace-pre-wrap
        "
        dangerouslySetInnerHTML={{ __html: blog.content }}
      />
    </CardContent>
  </Card>

  {/* VIDEO */}
  {videos[0] && (
    <div className="mt-10 rounded-2xl overflow-hidden shadow-xl border w-full">
      <video controls className="w-full max-h-[450px] bg-black">
        <source src={videos[0].url} />
      </video>
    </div>
  )}

  {/* AUDIO */}
  {audios[0] && (
    <div className="mt-10 rounded-2xl border px-4 py-4 bg-emerald-100/50 shadow-md w-full">
      <audio controls className="w-full">
        <source src={audios[0].url} />
      </audio>
    </div>
  )}
</div>
    </div>
  );
};

export default BlogDetails;
   