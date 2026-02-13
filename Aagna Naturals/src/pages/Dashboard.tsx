import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Package, Download, Info } from "lucide-react";
import { toast } from "sonner";
import { jsPDF } from "jspdf"; // 👉 make sure to `npm install jspdf`

type OrderItem = {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  price: number;
  products?: {
    name: string;
    image_url: string | null;
  } | null;
};

type Order = {
  id: string;
  user_id: string;
  total_amount: number;
  payment_status: string;
  delivery_status: string;
  created_at: string;
  order_items: OrderItem[];
};

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: orders = [], isLoading } = useQuery<Order[]>({
    queryKey: ["user-orders", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await (supabase as any)
        .from("orders")
        .select(
          `
          *,
          order_items (
            *,
            products (name, image_url)
          )
        `
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return (data ?? []) as Order[];
    },
    enabled: !!user,
  });

  const generateBill = (order: Order) => {
    try {
      const doc = new jsPDF();

      const shortId = order.id.slice(0, 8).toUpperCase();
      const createdDate = new Date(order.created_at).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      });

      // Header
      doc.setFontSize(18);
      doc.text("Aagna Naturals", 105, 15, { align: "center" });

      doc.setFontSize(11);
      doc.text("Aagna Naturals,", 105, 24, { align: "center" });
      doc.text("343, Banskshall Street,", 105, 30, { align: "center" });
      doc.text("Jaffna, Sri Lanka", 105, 36, { align: "center" });

      doc.setFontSize(10);
      doc.text("Email: aagnanaturals@gmail.com", 105, 44, { align: "center" });
      doc.text("Phone: +94 77 061 2310", 105, 50, { align: "center" });

      // Line
      doc.line(15, 55, 195, 55);

      // Bill title
      doc.setFontSize(14);
      doc.text("Order Bill / Summary", 15, 65);

      // Order Info
      doc.setFontSize(10);
      doc.text(`Order ID: ${shortId}`, 15, 75);
      doc.text(`Order Date: ${createdDate}`, 15, 81);
      if (user?.email) {
        doc.text(`Customer Email: ${user.email}`, 15, 87);
      }

      // Table header
      let y = 100;
      doc.setFontSize(11);
      doc.text("No.", 15, y);
      doc.text("Product", 30, y);
      doc.text("Qty", 120, y);
      doc.text("Price (LKR)", 140, y);
      doc.text("Total (LKR)", 170, y);

      doc.line(15, y + 2, 195, y + 2);

      // Table rows
      y += 8;
      doc.setFontSize(10);

      let index = 1;
      let subtotal = 0;

      for (const item of order.order_items) {
        const lineTotal = item.quantity * item.price;
        subtotal += lineTotal;

        // Avoid writing outside page
        if (y > 270) {
          doc.addPage();
          y = 20;
        }

        doc.text(String(index), 15, y);
        doc.text(String(item.product_name).substring(0, 40), 30, y); // trim for safety
        doc.text(String(item.quantity), 122, y, { align: "left" });
        doc.text(item.price.toFixed(2), 160, y, { align: "right" });
        doc.text(lineTotal.toFixed(2), 190, y, { align: "right" });

        y += 7;
        index++;
      }

      // Totals
      if (y + 20 > 280) {
        doc.addPage();
        y = 30;
      }

      doc.line(120, y, 195, y);
      y += 8;

      doc.setFontSize(11);
      doc.text("Total Amount (LKR):", 120, y);
      doc.text(order.total_amount.toFixed(2), 190, y, { align: "right" });

      y += 12;
      doc.setFontSize(9);
      doc.text(
        "Note: This is an order request bill. Payment and shipping will be handled manually by Aagna Naturals.",
        15,
        y,
        { maxWidth: 180 }
      );

      // Open PDF in new tab & download
      const blobUrl = doc.output("bloburl");
      window.open(blobUrl, "_blank");
      doc.save(`Aagna_Bill_${shortId}.pdf`);
    } catch (err) {
      console.error(err);
      toast.error("Unable to generate bill. Please try again.");
    }
  };

  if (!user) {
    navigate("/auth");
    return null;
  }

  // 🔹 Simple summary stats
  const totalOrders = orders.length;
  const totalAmount = orders.reduce(
    (sum, o) => sum + Number(o.total_amount || 0),
    0
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/70 to-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold">My Orders</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Orders are sent as requests. Aagna Naturals admin will review your
              details and arrange shipping manually. No online card payment is taken.
            </p>
          </div>
          {totalOrders > 0 && (
            <Button variant="outline" size="sm" onClick={() => navigate("/products")}>
              Continue Shopping
            </Button>
          )}
        </div>

        {/* 🔹 Summary Cards (only 2) */}
        <div className="grid gap-4 md:grid-cols-2 mb-8">
          <Card className="border-emerald-100 bg-white/80 backdrop-blur">
            <CardContent className="p-4">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Total Orders
              </p>
              <p className="text-2xl font-bold mt-1">{totalOrders}</p>
            </CardContent>
          </Card>

          <Card className="border-emerald-100 bg-white/80 backdrop-blur">
            <CardContent className="p-4">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Total Order Value
              </p>
              <p className="text-2xl font-bold mt-1">
                LKR {totalAmount.toFixed(2)}
              </p>
            </CardContent>
          </Card>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse bg-white/70">
                <CardContent className="p-6">
                  <div className="h-4 bg-muted rounded w-1/3 mb-4" />
                  <div className="h-24 bg-muted rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : totalOrders === 0 ? (
          <Card className="bg-white/80">
            <CardContent className="p-12 text-center">
              <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-2xl font-semibold mb-2">No orders yet</h2>
              <p className="text-muted-foreground mb-6">
                Send your first order request. Our team will review and ship manually.
              </p>
              <Button onClick={() => navigate("/products")}>
                Browse Products
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <Card
                key={order.id}
                className="overflow-hidden border-emerald-100 bg-white/90"
              >
                <CardHeader className="bg-gradient-to-r from-emerald-50 to-emerald-100">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <div>
                      {/* 🔹 Order ID removed from UI title */}
                      <CardTitle className="text-lg">Order Request</CardTitle>
                      <p className="text-xs text-muted-foreground mt-1">
                        Sent on{" "}
                        {new Date(order.created_at).toLocaleString(undefined, {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="flex items-start gap-2 mb-4 text-xs text-muted-foreground">
                    <Info className="h-3.5 w-3.5 mt-[2px]" />
                    <p>
                      This order is a manual request. Aagna Naturals will review your
                      details, confirm with you if needed, and arrange shipping
                      manually. No online card payment has been charged.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {order.order_items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-4 border-b last:border-0 pb-4 last:pb-0"
                      >
                        <div className="w-16 h-16 rounded bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                          {item.products?.image_url ? (
                            <img
                              src={item.products.image_url}
                              alt={item.product_name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Package className="h-6 w-6 text-primary" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-sm sm:text-base">
                            {item.product_name}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Qty: {item.quantity} × LKR {item.price.toFixed(2)}
                          </p>
                        </div>
                        <p className="font-semibold text-primary text-sm sm:text-base">
                          LKR {(item.quantity * item.price).toFixed(2)}
                        </p>
                      </div>
                    ))}

                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pt-4 border-t gap-4">
                      <div className="flex flex-wrap gap-2">
                        {/* 🔹 Reorder button removed, only Bill button */}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => generateBill(order)}
                        >
                          <Download className="mr-2 h-4 w-4" />
                          Bill
                        </Button>
                      </div>
                      <div className="text-right sm:text-right">
                        <p className="text-xs text-muted-foreground">
                          Total Order Value
                        </p>
                        <p className="text-2xl font-bold text-primary">
                          LKR {order.total_amount.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
