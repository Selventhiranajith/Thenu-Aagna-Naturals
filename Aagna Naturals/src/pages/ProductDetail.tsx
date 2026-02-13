import { useParams, useNavigate } from "react-router-dom";
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  ShoppingCart,
  Leaf,
  Package,
  MoreHorizontal,
  Star,
  Pencil,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useState, useEffect, useRef } from "react";

// Custom icons for WhatsApp / Facebook / Instagram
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

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // 🔹 Main product query (UNCHANGED)
  const { data: product, isLoading } = useQuery({
    queryKey: ["product", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  // 🔹 Reviews query
  const {
    data: reviews,
    isLoading: reviewsLoading,
  } = useQuery({
    queryKey: ["product-reviews", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("product_reviews")
        .select("*")
        .eq("product_id", id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  // 🔹 New review form state
  const [reviewRating, setReviewRating] = useState("5");
  const [reviewComment, setReviewComment] = useState("");

  // ⭐ NEW: track which review is being edited (if any)
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);

  // 🔹 Share menu state
  const [shareOpen, setShareOpen] = useState(false);
  const shareRef = useRef<HTMLDivElement | null>(null);

  // 🔹 Close share menu on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!shareOpen) return;
      if (shareRef.current && !shareRef.current.contains(event.target as Node)) {
        setShareOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [shareOpen]);

  const addToCart = async () => {
    if (!user) {
      toast.error("Please sign in to add items to cart");
      navigate("/auth");
      return;
    }

    if (!product) return;

    const { error } = await supabase.from("cart_items").upsert(
      {
        user_id: user.id,
        product_id: product.id,
        quantity: 1,
      },
      {
        onConflict: "user_id,product_id",
      }
    );

    if (error) {
      toast.error("Failed to add to cart");
    } else {
      toast.success("Added to cart!");
    }
  };

  // 🔹 Share helpers
  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("🔗 Link copied!");
  };

  const shareToWhatsApp = () => {
    if (!product) return;
    const text = `${product.name}\n${window.location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`);
    toast.success("Shared to WhatsApp!");
  };

  const shareToFacebook = () => {
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${window.location.href}`
    );
    toast.success("Shared to Facebook!");
  };

  const shareToInstagram = () => {
    if (!product) return;
    toast.warning(
      "Instagram doesn't support direct sharing via browser. Link copied — paste manually!"
    );
    navigator.clipboard.writeText(`${product.name}\n${window.location.href}`);
  };

  // ⭐ Helper: render stars for rating
  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((value) => (
          <Star
            key={value}
            className={`h-4 w-4 ${
              value <= rating
                ? "fill-yellow-400 text-yellow-400"
                : "text-muted-foreground"
            }`}
          />
        ))}
      </div>
    );
  };

  // ⭐ Mutation to submit NEW review (unchanged logic)
  const reviewMutation = useMutation({
    mutationFn: async () => {
      if (!user || !product) return;

      const trimmedComment = reviewComment.trim();
      if (!trimmedComment) {
        throw new Error("Empty comment");
      }

      const { error } = await supabase.from("product_reviews").insert({
        product_id: product.id,
        user_id: user.id,
        rating: Number(reviewRating),
        comment: trimmedComment,
        user_name:
          (user as any)?.user_metadata?.name ||
          (user as any)?.user_metadata?.full_name ||
          user.email,
      });

      if (error) throw error;
    },
    onSuccess: () => {
      setReviewRating("5");
      setReviewComment("");
      toast.success("Thank you for your review! 🌿");
      queryClient.invalidateQueries({ queryKey: ["product-reviews", id] });
    },
    onError: () => {
      toast.error("Failed to submit review. Please try again.");
    },
  });

  // ⭐ NEW: Mutation to UPDATE existing review
  const updateReviewMutation = useMutation({
    mutationFn: async () => {
      if (!user || !product || !editingReviewId) return;

      const trimmedComment = reviewComment.trim();
      if (!trimmedComment) {
        throw new Error("Empty comment");
      }

      const { error } = await supabase
        .from("product_reviews")
        .update({
          rating: Number(reviewRating),
          comment: trimmedComment,
        })
        .eq("id", editingReviewId)
        .eq("user_id", user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Review updated successfully ✏️");
      setEditingReviewId(null);
      setReviewRating("5");
      setReviewComment("");
      queryClient.invalidateQueries({ queryKey: ["product-reviews", id] });
    },
    onError: () => {
      toast.error("Failed to update review. Please try again.");
    },
  });

  // ⭐ NEW: Mutation to DELETE existing review
  const deleteReviewMutation = useMutation({
    mutationFn: async (reviewId: string) => {
      if (!user) return;
      const { error } = await supabase
        .from("product_reviews")
        .delete()
        .eq("id", reviewId)
        .eq("user_id", user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Review deleted successfully 🗑️");
      queryClient.invalidateQueries({ queryKey: ["product-reviews", id] });
    },
    onError: () => {
      toast.error("Failed to delete review.");
    },
  });

  const handleSubmitReview = () => {
    if (!user) {
      toast.error("Please sign in to write a review");
      navigate("/auth");
      return;
    }

    if (!reviewRating || !reviewComment.trim()) {
      toast.error("Please add rating and comment");
      return;
    }

    // ⭐ If editing, update existing review; else create new
    if (editingReviewId) {
      updateReviewMutation.mutate();
    } else {
      reviewMutation.mutate();
    }
  };

  // ⭐ Average rating
  const reviewsArray = (reviews as any[]) || [];
  const averageRating =
    reviewsArray.length > 0
      ? reviewsArray.reduce(
          (sum, r) => sum + (Number(r.rating) || 0),
          0
        ) / reviewsArray.length
      : null;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-96 bg-muted rounded-lg mb-8" />
            <div className="h-8 bg-muted rounded w-1/2 mb-4" />
            <div className="h-4 bg-muted rounded w-full mb-2" />
            <div className="h-4 bg-muted rounded w-3/4" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8 text-center">
          <Leaf className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Product not found</h2>
          <Button onClick={() => navigate("/products")}>
            Back to Products
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => navigate("/products")}
          className="mb-6"
        >
          ← Back to Products
        </Button>

        <div className="grid gap-8 md:grid-cols-2">
          {/* PRODUCT IMAGE + SHARE BUTTON */}
          <div className="rounded-lg overflow-hidden bg-gradient-to-br from-primary/10 to-accent/10 aspect-square flex items-center justify-center relative">
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <Leaf className="h-32 w-32 text-primary" />
            )}

            {/* 3-dot share button on right top */}
            <div
              ref={shareRef}
              className="absolute top-3 right-3 text-right z-20"
            >
              <button
                onClick={() => setShareOpen((prev) => !prev)}
                className="inline-flex items-center justify-center rounded-full bg-white/90 shadow-md p-2 hover:bg-white transition"
              >
                <MoreHorizontal className="h-5 w-5 text-foreground" />
              </button>

              {shareOpen && (
                <div className="mt-2 w-44 rounded-xl border bg-white shadow-lg text-sm absolute right-0">
                  <button
                    className="flex w-full items-center px-3 py-2 hover:bg-muted"
                    onClick={shareToWhatsApp}
                  >
                    <WhatsAppIcon />
                    WhatsApp
                  </button>
                  <button
                    className="flex w-full items-center px-3 py-2 hover:bg-muted"
                    onClick={shareToFacebook}
                  >
                    <FacebookIcon />
                    Facebook
                  </button>
                  <button
                    className="flex w-full items-center px-3 py-2 hover:bg-muted"
                    onClick={shareToInstagram}
                  >
                    <InstagramIcon />
                    Instagram
                  </button>
                  <button
                    className="flex w-full items-center px-3 py-2 hover:bg-muted"
                    onClick={copyLink}
                  >
                    <span className="mr-2 text-xs">🔗</span>
                    Copy Link
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* PRODUCT DETAILS */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h1 className="text-4xl font-bold text-foreground">
                  {product.name}
                </h1>
                <Badge
                  variant={product.stock_count > 0 ? "default" : "destructive"}
                >
                  <Package className="mr-1 h-3 w-3" />
                  {product.stock_count > 0
                    ? `${product.stock_count} in stock`
                    : "Out of stock"}
                </Badge>
              </div>
              <p className="text-3xl font-bold text-primary">
                LKR{product.price}
              </p>

              {/* ⭐ Rating summary */}
              {averageRating !== null && (
                <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                  {renderStars(Math.round(averageRating))}
                  <span className="font-medium text-foreground">
                    {averageRating.toFixed(1)}
                  </span>
                  <span>· {reviewsArray.length} review(s)</span>
                </div>
              )}
            </div>

            <Separator />

            <div>
              <h3 className="text-xl font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground">{product.description}</p>
            </div>

            {product.benefits && (
              <Card className="bg-muted/50">
                <CardContent className="pt-6">
                  <h3 className="text-xl font-semibold mb-2 text-primary">
                    Benefits
                  </h3>
                  <p className="text-foreground whitespace-pre-line">
                    {product.benefits}
                  </p>
                </CardContent>
              </Card>
            )}

            {product.ingredients && (
              <div>
                <h3 className="text-xl font-semibold mb-2">Ingredients</h3>
                <p className="text-muted-foreground">
                  {product.ingredients}
                </p>
              </div>
            )}

            {product.usage_instructions && (
              <div>
                <h3 className="text-xl font-semibold mb-2">
                  Usage Instructions
                </h3>
                <p className="text-muted-foreground whitespace-pre-line">
                  {product.usage_instructions}
                </p>
              </div>
            )}

            {/* ⭐ CUSTOMER REVIEWS SECTION */}
            <div className="mt-6 space-y-4">
              <h3 className="text-xl font-semibold">Customer Reviews</h3>

              {/* Review form */}
              <Card className="border-dashed">
                <CardContent className="pt-6 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <div>
                      <label className="text-sm font-medium text-foreground">
                        Your Rating
                      </label>
                      <div className="mt-1 flex items-center gap-2">
                        <select
                          value={reviewRating}
                          onChange={(e) => setReviewRating(e.target.value)}
                          className="border rounded-md px-2 py-1 text-sm bg-background"
                        >
                          <option value="5">5 - Excellent</option>
                          <option value="4">4 - Good</option>
                          <option value="3">3 - Average</option>
                          <option value="2">2 - Poor</option>
                          <option value="1">1 - Very Bad</option>
                        </select>
                        {renderStars(Number(reviewRating))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-foreground">
                      Your Comment
                    </label>
                    <textarea
                      className="mt-1 w-full border rounded-md px-3 py-2 text-sm min-h-[80px] bg-background"
                      placeholder="Share your experience with this product..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                    />
                  </div>

                  <div className="flex justify-between items-center">
                    {editingReviewId && (
                      <button
                        type="button"
                        className="text-xs text-muted-foreground hover:underline"
                        onClick={() => {
                          setEditingReviewId(null);
                          setReviewRating("5");
                          setReviewComment("");
                        }}
                      >
                        Cancel edit
                      </button>
                    )}
                    <div className="flex-1" />
                    <Button
                      size="sm"
                      onClick={handleSubmitReview}
                      disabled={
                        reviewMutation.isPending ||
                        updateReviewMutation.isPending
                      }
                    >
                      {reviewMutation.isPending || updateReviewMutation.isPending
                        ? editingReviewId
                          ? "Updating..."
                          : "Submitting..."
                        : editingReviewId
                        ? "Update Review"
                        : "Submit Review"}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Review list */}
              <div className="space-y-3">
                {reviewsLoading ? (
                  <p className="text-sm text-muted-foreground">
                    Loading reviews...
                  </p>
                ) : reviewsArray.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No reviews yet. Be the first to share your feedback!
                  </p>
                ) : (
                  reviewsArray.map((review: any) => {
                    const isOwnReview =
                      user && review.user_id && review.user_id === user.id;

                    return (
                      <Card key={review.id}>
                        <CardContent className="py-4 space-y-1">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex flex-col">
                              <div className="font-medium text-sm">
                                {review.user_name || "Anonymous"}
                              </div>
                              {review.created_at && (
                                <p className="text-[11px] text-muted-foreground mt-0.5">
                                  {new Date(
                                    review.created_at
                                  ).toLocaleString()}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center gap-3">
                              {renderStars(Number(review.rating) || 0)}

                              {isOwnReview && (
                                <div className="flex items-center gap-2">
                                  <button
                                    className="text-xs text-primary hover:underline inline-flex items-center gap-1"
                                    onClick={() => {
                                      setEditingReviewId(review.id);
                                      setReviewRating(
                                        String(review.rating ?? "5")
                                      );
                                      setReviewComment(
                                        review.comment ?? ""
                                      );
                                      // optional scroll into view
                                      // window.scrollTo({ top: 0, behavior: "smooth" });
                                    }}
                                  >
                                    <Pencil className="h-3 w-3" />
                                    Edit
                                  </button>
                                  <button
                                    className="text-xs text-destructive hover:underline inline-flex items-center gap-1"
                                    onClick={() =>
                                      deleteReviewMutation.mutate(review.id)
                                    }
                                  >
                                    <Trash2 className="h-3 w-3" />
                                    Delete
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>

                          <p className="text-sm text-foreground">
                            {review.comment}
                          </p>
                        </CardContent>
                      </Card>
                    );
                  })
                )}
              </div>
            </div>

            {/* ADD TO CART BUTTON (UNCHANGED) */}
            <Button
              size="lg"
              className="w-full"
              onClick={addToCart}
              disabled={product.stock_count === 0}
            >
              <ShoppingCart className="mr-2 h-5 w-5" />
              {product.stock_count === 0 ? "Out of Stock" : "Add to Cart"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
