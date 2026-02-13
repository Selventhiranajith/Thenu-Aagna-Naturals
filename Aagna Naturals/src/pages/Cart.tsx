import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

const Cart = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: cartItems, isLoading } = useQuery({
    queryKey: ["cart", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("cart_items")
        .select(`
          *,
          products (*)
        `)
        .eq("user_id", user.id);

      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const updateQuantityMutation = useMutation({
    mutationFn: async ({ id, quantity }: { id: string; quantity: number }) => {
      const { error } = await supabase
        .from("cart_items")
        .update({ quantity })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });

  const removeItemMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("cart_items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      toast.success("Item removed from cart");
    },
  });

  const total =
    cartItems?.reduce(
      (sum, item) => sum + (item.products?.price || 0) * item.quantity,
      0
    ) || 0;

  const itemCount =
    cartItems?.reduce((sum, item) => sum + (item.quantity || 0), 0) || 0;

  if (!user) {
    navigate("/auth");
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/60 via-background to-muted/40">
      <Navbar />
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-1">
              Shopping Cart
            </h1>
            <p className="text-sm md:text-base text-muted-foreground">
              Review your selected Ayurvedic products before checkout.
            </p>
          </div>
          {cartItems && cartItems.length > 0 && (
            <div className="text-sm text-muted-foreground">
              <span className="inline-flex items-center rounded-full bg-white px-3 py-1 border text-xs md:text-sm">
                {itemCount} item{itemCount !== 1 ? "s" : ""} in your cart
              </span>
            </div>
          )}
        </div>

        {isLoading ? (
          // Loading skeleton
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card
                key={i}
                className="animate-pulse rounded-2xl border border-emerald-50 bg-white/80"
              >
                <CardContent className="p-6">
                  <div className="h-24 bg-muted rounded-xl" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : !cartItems || cartItems.length === 0 ? (
          // Empty state
          <Card className="rounded-2xl border border-dashed border-emerald-100 bg-white/90 shadow-[var(--shadow-card)]">
            <CardContent className="p-12 text-center flex flex-col items-center">
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50">
                <ShoppingBag className="h-10 w-10 text-primary" />
              </div>
              <h2 className="text-2xl font-semibold mb-2">
                Your cart is empty
              </h2>
              <p className="text-muted-foreground mb-6 max-w-sm">
                Add some herbal oils, powders, or wellness products to start
                your Aagna Naturals journey.
              </p>
              <Button
                onClick={() => navigate("/products")}
                className="rounded-full px-6"
              >
                Browse Products
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Left: items list */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item: any) => (
                <Card
                  key={item.id}
                  className="rounded-2xl border border-emerald-50 bg-white/95 shadow-[var(--shadow-card)]"
                >
                  <CardContent className="p-5 md:p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                      {/* Product image */}
                      <div className="w-full sm:w-24 h-32 sm:h-24 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {item.products?.image_url ? (
                          <img
                            src={item.products.image_url}
                            alt={item.products.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ShoppingBag className="h-8 w-8 text-primary" />
                        )}
                      </div>

                      {/* Details */}
                      <div className="flex-1 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-semibold text-base md:text-lg mb-1">
                              {item.products?.name}
                            </h3>
                            <p className="text-muted-foreground text-xs md:text-sm mb-1">
                              {item.products?.description || "—"}
                            </p>
                            {item.products?.price && (
                              <p className="text-xs text-muted-foreground">
                                LKR {item.products.price.toFixed(2)}{" "}
                                <span className="opacity-75">/ each</span>
                              </p>
                            )}
                          </div>

                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-destructive hover:text-destructive hover:bg-destructive/5"
                            onClick={() => removeItemMutation.mutate(item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        {/* Quantity + line total */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                          <div className="flex items-center gap-2">
                            <Button
                              size="icon"
                              variant="outline"
                              className="rounded-full"
                              onClick={() =>
                                updateQuantityMutation.mutate({
                                  id: item.id,
                                  quantity: Math.max(1, item.quantity - 1),
                                })
                              }
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                            <span className="w-10 text-center font-medium text-sm">
                              {item.quantity}
                            </span>
                            <Button
                              size="icon"
                              variant="outline"
                              className="rounded-full"
                              onClick={() =>
                                updateQuantityMutation.mutate({
                                  id: item.id,
                                  quantity: item.quantity + 1,
                                })
                              }
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>

                          <div className="text-right">
                            <span className="text-sm md:text-base font-semibold text-primary">
                              LKR
                              {(
                                (item.products?.price || 0) * item.quantity
                              ).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Right: summary */}
            <div className="lg:col-span-1">
              <Card className="sticky top-24 rounded-2xl border border-emerald-50 bg-white/95 shadow-[var(--shadow-card)]">
                <CardContent className="p-6 space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold mb-1">Order Summary</h2>
                    <p className="text-xs text-muted-foreground">
                      Review total before proceeding to secure checkout.
                    </p>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-medium">
                        LKR{total.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Items ({itemCount})
                      </span>
                      <span className="font-medium">{itemCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Shipping</span>
                      <span className="font-medium">
                        Calculated at checkout
                      </span>
                    </div>

                    <div className="h-px bg-border my-4" />

                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span className="text-primary">
                        LKR{total.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <Button
                    className="w-full rounded-full mt-2"
                    size="lg"
                    onClick={() => navigate("/checkout")}
                  >
                    Proceed to Checkout
                  </Button>

                  <button
                    type="button"
                    className="w-full text-xs text-muted-foreground underline-offset-2 hover:underline mt-2"
                    onClick={() => navigate("/products")}
                  >
                    Continue shopping
                  </button>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
