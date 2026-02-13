import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

export const OrdersManagement = () => {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Load orders + profiles + items separately
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);

      // 1️⃣ Fetch orders
      const { data: orders, error: orderErr } = await supabase
        .from("orders")
        .select("id, user_id")
        .order("created_at", { ascending: false });

      if (orderErr) {
        console.log(orderErr);
        return;
      }

      // 2️⃣ Fetch profiles manually
      const userIds = orders.map((o) => o.user_id);
      const { data: profiles, error: profErr } = await supabase
        .from("profiles")
        .select("id, name, phone, address")
        .in("id", userIds);

      if (profErr) {
        console.log(profErr);
        return;
      }

      // 3️⃣ Fetch order items manually
      const orderIds = orders.map((o) => o.id);
      const { data: items, error: itemsErr } = await supabase
        .from("order_items")
        .select("order_id, product_name, quantity, price")
        .in("order_id", orderIds);

      if (itemsErr) {
        console.log(itemsErr);
        return;
      }

      // 4️⃣ Merge everything into 1 table row list
      const merged: any[] = [];

      orders.forEach((order) => {
        const profile = profiles.find((p) => p.id === order.user_id);

        const orderItems = items.filter((i) => i.order_id === order.id);

        orderItems.forEach((item) => {
          merged.push({
            order_id: order.id,
            name: profile?.name ?? "N/A",
            phone: profile?.phone ?? "N/A",
            address: profile?.address ?? "N/A",
            product_name: item.product_name,
            quantity: item.quantity,
            price: item.price,
          });
        });
      });

      setRows(merged);
      setLoading(false);
    };

    loadData();
  }, []);

  // DELETE ORDER
  const deleteOrder = async (id: string) => {
    await supabase.from("order_items").delete().eq("order_id", id);
    await supabase.from("orders").delete().eq("id", id);

    setRows(rows.filter((r) => r.order_id !== id));
    toast.success("Order deleted");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">Orders Management</CardTitle>
      </CardHeader>

      <CardContent>
        {loading ? (
          <p>Loading...</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Address</TableHead>
                <TableHead>Product Name</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {rows.map((r, i) => (
                <TableRow key={i}>
                  <TableCell>{r.name}</TableCell>
                  <TableCell>{r.phone}</TableCell>
                  <TableCell className="max-w-xs">{r.address}</TableCell>
                  <TableCell>{r.product_name}</TableCell>
                  <TableCell>{r.quantity}</TableCell>
                  <TableCell>LKR{r.price}</TableCell>
                  <TableCell>
                    <Button
                      size="icon"
                      variant="destructive"
                      onClick={() => deleteOrder(r.order_id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};
