import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Loader2, MapPin, Phone, User, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

const Checkout = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(false);

  // Fetch cart items
  const { data: cartItems } = useQuery({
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

  // Fetch profile
  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user?.id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  // Create Order
  const createOrderMutation = useMutation({
    mutationFn: async () => {
      const total = cartItems.reduce(
        (sum, item) => sum + (item.products?.price || 0) * item.quantity,
        0
      );

      // Create order entry
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          total_amount: total,
          payment_status: "pending",
          delivery_status: "processing",
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // Insert order items
      const itemsToInsert = cartItems.map((item) => ({
        order_id: order.id,
        product_id: item.products?.id,
        product_name: item.products?.name,
        quantity: item.quantity,
        price: item.products?.price,
      }));

      const { error: itemErr } = await supabase
        .from("order_items")
        .insert(itemsToInsert);

      if (itemErr) throw itemErr;

      // Clear cart
      await supabase.from("cart_items").delete().eq("user_id", user.id);

      return order.id;
    },
    onSuccess: () => {
      toast.success("Order placed successfully!");
      navigate("/order-success");
    },
    onError: () => {
      toast.error("Order failed. Try again.");
      setProcessing(false);
    },
  });

  const handleCheckout = () => {
    setProcessing(true);
    createOrderMutation.mutate();
  };

  const total =
    cartItems?.reduce(
      (sum, item) => sum + (item.products?.price || 0) * item.quantity,
      0
    ) || 0;

  const itemCount =
    cartItems?.reduce((sum, item) => sum + (item.quantity || 0), 0) || 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/60 via-background to-muted/40">
      <Navbar />
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-8 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-1">Checkout</h1>
            <p className="text-sm md:text-base text-muted-foreground">
              Confirm your delivery details and place your order securely.
            </p>
          </div>

          {itemCount > 0 && (
            <span className="inline-flex items-center rounded-full bg-white px-3 py-1 border text-xs md:text-sm text-muted-foreground">
              {itemCount} item{itemCount !== 1 ? "s" : ""} in your order
            </span>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* LEFT */}
          <div className="lg:col-span-2 space-y-6">
            {/* Delivery info */}
            <Card className="rounded-2xl border border-emerald-50 bg-white/95 shadow-[var(--shadow-card)]">
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
                <CardTitle className="text-lg md:text-xl">
                  Delivery Information
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full text-xs md:text-sm"
                  onClick={() => navigate("/profile")}
                >
                  Edit Profile
                </Button>
              </CardHeader>
              <CardContent className="space-y-3 text-sm md:text-base">
                <div className="flex items-start gap-3">
                  <User className="h-4 w-4 mt-1 text-primary" />
                  <div>
                    <p className="text-muted-foreground text-xs uppercase tracking-wide">
                      Name
                    </p>
                    <p className="font-medium">
                      {profile?.name || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 mt-1 text-primary" />
                  <div>
                    <p className="text-muted-foreground text-xs uppercase tracking-wide">
                      Phone
                    </p>
                    <p className="font-medium">
                      {profile?.phone || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 mt-1 text-primary" />
                  <div>
                    <p className="text-muted-foreground text-xs uppercase tracking-wide">
                      Address
                    </p>
                    <p className="font-medium whitespace-pre-wrap">
                      {profile?.address || "No address saved. Please update in profile."}
                    </p>
                  </div>
                </div>

                <p className="mt-2 text-[11px] text-muted-foreground">
                  Note: Please ensure your phone number and address are correct
                  to avoid delivery delays.
                </p>
              </CardContent>
            </Card>

            {/* Order items */}
            <Card className="rounded-2xl border border-emerald-50 bg-white/95 shadow-[var(--shadow-card)]">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg md:text-xl">
                  Order Items
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {!cartItems || cartItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-6 text-center text-sm text-muted-foreground">
                    <ShoppingBag className="h-8 w-8 mb-2 text-muted-foreground" />
                    <p>No items in your cart.</p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-3 rounded-full"
                      onClick={() => navigate("/products")}
                    >
                      Go to Products
                    </Button>
                  </div>
                ) : (
                  cartItems.map((item: any) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 border-b border-dashed border-muted pb-3 last:border-none last:pb-0"
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <div className="hidden sm:flex h-12 w-12 items-center justify-center rounded-lg bg-muted/60 overflow-hidden">
                          {item.products?.image_url ? (
                            <img
                              src={item.products.image_url}
                              alt={item.products.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <ShoppingBag className="h-5 w-5 text-primary" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm md:text-base font-medium">
                            {item.products?.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Qty: {item.quantity}
                          </p>
                        </div>
                      </div>
                      <p className="font-semibold text-sm md:text-base">
                        LKR
                        {(
                          (item.products?.price || 0) * item.quantity
                        ).toFixed(2)}
                      </p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          {/* RIGHT – summary */}
          <Card className="sticky top-24 rounded-2xl border border-emerald-50 bg-white/95 shadow-[var(--shadow-card)]">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg md:text-xl">
                Payment Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm md:text-base">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">
                    LKR{total.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Items</span>
                  <span className="font-medium">{itemCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-medium">
                    Calculated at delivery
                  </span>
                </div>

                <div className="h-px bg-border my-3" />

                <div className="flex justify-between text-base md:text-lg font-semibold">
                  <span>Total</span>
                  <span className="text-primary">
                    LKR{total.toFixed(2)}
                  </span>
                </div>
              </div>

              <Button
                className="w-full mt-4 rounded-full"
                disabled={processing || !cartItems || cartItems.length === 0}
                onClick={handleCheckout}
              >
                {processing && (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                )}
                {processing ? "Processing..." : "Place Order"}
              </Button>

              <p className="text-[11px] text-muted-foreground text-center mt-2">
                This order is a manual request. Aagna Naturals will review your details, confirm with you if needed, and arrange shipping manually. No online card payment has been charged.
              </p>

              <button
                type="button"
                className="w-full text-[11px] text-muted-foreground underline-offset-2 hover:underline mt-1"
                onClick={() => navigate("/cart")}
              >
                Back to Cart
              </button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
