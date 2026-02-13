import { 
  useState,
  useMemo,
  MouseEvent,
  useEffect,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/Navbar";
import {
  ShoppingCart,
  Leaf,
  MessageCircle,
  Search,
  Filter,
  Heart,
  SlidersHorizontal,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

// Category filter options
const CATEGORY_FILTERS = [
  { value: "all", label: "All" },
  { value: "skin care", label: "Skin Care" },
  { value: "hair care", label: "Hair Care" },
  { value: "eye care", label: "Eye Care" },
  { value: "weight management", label: "Weight Management" },
  { value: "oral care", label: "Oral Care" },
  { value: "womens health", label: "Womens Health" },
  { value: "mens health", label: "Mens Health" },
  { value: "health supliment", label: "Health Supliment" },
  { value: "others", label: "Others" },
];

type SortOption = "latest" | "price-asc" | "price-desc";

const normalize = (val?: string | null) => (val || "").toLowerCase().trim();

type WishlistCountRow = {
  product_id: string;
  like_count: number;
};

const Products = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortOption>("latest");

  const WHATSAPP_NUMBER = "+94770612310";

  const [profileData, setProfileData] = useState({
    name: "",
    phone: "",
    address: "",
  });

  // ⭐ Read category from URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const categoryFromUrl = params.get("category");

    if (
      categoryFromUrl &&
      CATEGORY_FILTERS.some((c) => c.value === categoryFromUrl)
    ) {
      setActiveCategory(categoryFromUrl);
    } else {
      setActiveCategory("all");
    }
  }, [location.search]);

  useEffect(() => {
    const loadProfile = async () => {
      if (!user) return;

      const { data } = await supabase
        .from("profiles")
        .select("name, phone, address")
        .eq("id", user.id)
        .single();

      if (data) {
        setProfileData({
          name: data.name || "",
          phone: data.phone || "",
          address: data.address || "",
        });
      }
    };

    loadProfile();
  }, [user]);

  const sendWhatsAppOrder = (product: any) => {
    const name = profileData.name || "Not provided";
    const phone = profileData.phone || "Not provided";
    const address = profileData.address || "Not provided";

    const message =
      `Hello, I want to order this product:%0A%0A` +
      `🛒 Product Name: ${product.name}%0A` +
      `💰 Price: LKR ${product.price}%0A` +
      `📦 Stock: ${product.stock_count}%0A%0A` +
      `My Details:%0A` +
      `👤 Name: ${name}%0A` +
      `📱 Phone: ${phone}%0A` +
      `🏠 Address: ${address}%0A%0A` +
      `Please confirm the order.`;

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
    window.open(url, "_blank");
  };

  // Products Query
  const { data: products, isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  // Wishlist rows (user-specific)
  const { data: wishlistRows } = useQuery({
    queryKey: ["wishlist", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("wishlist")
        .select("product_id")
        .eq("user_id", user!.id);

      if (error) throw error;
      return data as { product_id: string }[];
    },
  });

  const wishlistSet = useMemo(() => {
    const set = new Set<string>();
    (wishlistRows || []).forEach((row) => set.add(row.product_id));
    return set;
  }, [wishlistRows]);

  // ❤️ Wishlist Count Query (RPC)
  const { data: wishlistCounts } = useQuery({
    queryKey: ["wishlist-counts"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("wishlist_counts");
      if (error) throw error;
      return data as WishlistCountRow[];
    },
  });

  const wishlistCountMap = useMemo(() => {
    const map: Record<string, number> = {};
    (wishlistCounts || []).forEach((row) => {
      map[row.product_id] = Number(row.like_count || 0);
    });
    return map;
  }, [wishlistCounts]);

  // Add to cart
  const addToCart = async (productId: string) => {
    if (!user) {
      toast.error("Please sign in to add items to cart");
      navigate("/auth");
      return;
    }

    const { error } = await supabase.from("cart_items").upsert(
      {
        user_id: user.id,
        product_id: productId,
        quantity: 1,
      },
      {
        onConflict: "user_id,product_id",
      }
    );

    if (error) toast.error("Failed to add to cart");
    else toast.success("Added to cart!");
  };

  // Wishlist Toggle
  const toggleWishlist = async (
    e: MouseEvent<HTMLButtonElement>,
    productId: string
  ) => {
    e.stopPropagation();

    if (!user) {
      toast.error("Please sign in to use wishlist");
      navigate("/auth");
      return;
    }

    try {
      if (wishlistSet.has(productId)) {
        const { error } = await supabase
          .from("wishlist")
          .delete()
          .eq("user_id", user.id)
          .eq("product_id", productId);

        if (error) throw error;

        toast.success("Removed from wishlist");
      } else {
        const { error } = await supabase.from("wishlist").insert({
          user_id: user.id,
          product_id: productId,
        });

        if (error) throw error;

        toast.success("Added to wishlist");
      }

      queryClient.invalidateQueries({ queryKey: ["wishlist", user.id] });
      queryClient.invalidateQueries({ queryKey: ["wishlist-counts"] });
    } catch {
      toast.error("Failed to update wishlist");
    }
  };

  // Filters + Search + Sorting
  const filteredProducts = useMemo(() => {
    if (!products) return [];

    let list = [...products];

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p: any) =>
          normalize(p.name).includes(q) ||
          normalize(p.description).includes(q)
      );
    }

    if (activeCategory !== "all") {
      list = list.filter((p: any) => {
        const productCategory = normalize(
          (p.category as string) || (p.category_name as string) || ""
        );
        return productCategory === normalize(activeCategory);
      });
    }

    if (sortBy === "price-asc") {
      list.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => Number(b.price) - Number(a.price));
    }

    return list;
  }, [products, search, activeCategory, sortBy]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/60 via-white to-emerald-50/40">
      <Navbar />

      <div className="container mx-auto px-4 py-10">
        {/* HEADER */}
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 shadow-sm">
              <Leaf className="h-4 w-4" />
              Premium Ayurvedic Products
            </div>
            <h1 className="mt-3 text-4xl font-extrabold  tracking-tight text-emerald-900">
              Explore Our Products
            </h1>
            <p className="mt-1 text-sm md:text-base text-muted-foreground leading-relaxed">
              Authentic herbal formulas crafted with traditional Ayurvedic wisdom
              and high-grade clinic standards.
            </p>
          </div>

          <div className="rounded-2xl border bg-white/70 backdrop-blur-lg px-5 py-4 text-xs md:text-sm shadow-lg max-w-sm">
            <p className="font-semibold text-foreground text-base">
              Need help choosing the right product?
            </p>
            <p className="mt-1 text-muted-foreground">
              Chat with us on WhatsApp for personalized suggestions.
            </p>

            <Button
              size="sm"
              className="mt-3 w-full bg-green-600 hover:bg-green-700 text-white flex items-center justify-center gap-2 rounded-xl shadow"
              onClick={() => window.open(`https://wa.me/${WHATSAPP_NUMBER}`, "_blank")}
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </Button>
          </div>
        </div>

        {/* FILTERS */}
        {!isLoading && products && products.length > 0 && (
          <div className="mb-8 space-y-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="w-full md:max-w-md relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  className="w-full rounded-xl border bg-white/80 px-10 py-2 text-sm focus:ring-2 focus:ring-emerald-500 shadow-sm"
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4">
                <div className="inline-flex items-center gap-2 text-xs md:text-sm text-muted-foreground">
                  <Filter className="h-4 w-4" />
                  Filter by category
                </div>

                <div className="flex items-center gap-2 text-xs md:text-sm">
                  <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
                  <select
                    className="rounded-lg border bg-white/90 px-3 py-1 text-xs md:text-sm focus:ring-2 focus:ring-emerald-500"
                    value={sortBy}
                    onChange={(e) =>
                      setSortBy(e.target.value as SortOption)
                    }
                  >
                    <option value="latest">Latest</option>
                    <option value="price-asc">Price: Low → High</option>
                    <option value="price-desc">Price: High → Low</option>
                  </select>
                </div>
              </div>
            </div>

            {/* CATEGORY FILTER BUTTONS */}
            <div className="relative -mx-2 overflow-x-auto pb-1">
              <div className="flex flex-nowrap gap-2 px-2">
                {CATEGORY_FILTERS.map((cat) => {
                  const isActive = activeCategory === cat.value;
                  return (
                    <Button
                      key={cat.value}
                      type="button"
                      size="sm"
                      variant={isActive ? "default" : "outline"}
                      className={
                        "rounded-full text-xs md:text-sm px-4 py-1 whitespace-nowrap border " +
                        (isActive
                          ? "shadow-sm bg-emerald-600 text-white border-emerald-600"
                          : "bg-white/70 hover:bg-white text-muted-foreground backdrop-blur")
                      }
                      onClick={() => setActiveCategory(cat.value)}
                    >
                      {cat.label}
                    </Button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* LOADING */}
        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <Card
                key={i}
                className="animate-pulse overflow-hidden rounded-2xl border bg-white/70 backdrop-blur"
              >
                <div className="h-48 bg-muted" />
                <CardHeader>
                  <div className="h-6 bg-muted rounded" />
                </CardHeader>
                <CardContent>
                  <div className="h-4 bg-muted rounded mb-2" />
                  <div className="h-4 bg-muted rounded w-2/3" />
                </CardContent>
                <CardFooter>
                  <div className="h-9 bg-muted rounded w-full" />
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : products && products.length > 0 ? (
          <>
            {/* EMPTY FILTER RESULT */}
            {filteredProducts.length === 0 ? (
              <div className="text-center py-16 rounded-3xl border border-dashed bg-white/60 backdrop-blur">
                <Leaf className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg font-medium text-muted-foreground">
                  No products found
                </p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((product: any) => {
                  const isLiked = wishlistSet.has(product.id);
                  const likeCount = wishlistCountMap[product.id] || 0;

                  return (
                    <Card
                      key={product.id}
                      className="group overflow-hidden rounded-2xl border bg-white/80 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer flex flex-col"
                      onClick={() => navigate(`/products/${product.id}`)}
                    >
                      <div className="relative h-48 bg-gradient-to-br from-emerald-50 to-emerald-100">
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <Leaf className="h-16 w-16 text-primary mx-auto my-auto" />
                        )}

                        {product.category && (
                          <span className="absolute top-3 left-3 rounded-full bg-black/60 px-3 py-1 text-[11px] font-medium uppercase tracking-wide text-white backdrop-blur">
                            {String(product.category)}
                          </span>
                        )}

                        <button
                          className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 shadow"
                          onClick={(e) => toggleWishlist(e, product.id)}
                        >
                          <Heart
                            className={`h-4 w-4 ${
                              isLiked
                                ? "fill-red-500 text-red-500"
                                : "text-emerald-700"
                            }`}
                          />
                          <span className="text-[11px] text-foreground">
                            {likeCount}
                          </span>
                        </button>

                        <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-emerald-700 shadow">
                          Stock: {product.stock_count}
                        </span>
                      </div>

                      <CardHeader className="pb-2">
                        <CardTitle className="line-clamp-1 text-lg font-semibold tracking-tight">
                          {product.name}
                        </CardTitle>
                      </CardHeader>

                      <CardContent className="pb-4 flex-1 flex flex-col justify-between">

                        {/* ❌ RATING REMOVED HERE */}

                        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                          {product.description}
                        </p>

                        <p className="text-[11px] text-emerald-700 font-medium mb-3">
                          ✔ 100% Herbal • ✔ Clinic Grade • ✔ Trusted Remedy
                        </p>

                        <div className="flex items-end justify-between">
                          <div>
                            <p className="text-[11px] uppercase tracking-wide text-muted-foreground mb-1">
                              Price
                            </p>
                            <span className="text-2xl font-bold text-emerald-700">
                              LKR {product.price}
                            </span>
                          </div>

                          <div className="text-right text-xs text-muted-foreground">
                            <p className="font-medium text-emerald-700">
                              Ayurveda Grade
                            </p>
                            <p>Clinic-use quality</p>
                          </div>
                        </div>
                      </CardContent>

                      <CardFooter className="flex gap-2 py-3 border-t bg-emerald-50/50">
                        <Button
                          className="w-full rounded-xl shadow-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(product.id);
                          }}
                          disabled={product.stock_count === 0}
                        >
                          <ShoppingCart className="mr-2 h-4 w-4" />
                          {product.stock_count === 0 ? "Out of Stock" : "Add to Cart"}
                        </Button>

                        <Button
                          className="w-full rounded-xl bg-green-600 hover:bg-green-700 text-white flex items-center justify-center shadow"
                          onClick={(e) => {
                            e.stopPropagation();
                            sendWhatsAppOrder(product);
                          }}
                        >
                          <MessageCircle className="mr-2 h-4 w-4" />
                          Message
                        </Button>
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16 rounded-3xl border border-dashed bg-white/60 backdrop-blur">
            <Leaf className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium text-muted-foreground">
              No products available yet
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Please check back soon for the latest Ayurvedic remedies.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;
