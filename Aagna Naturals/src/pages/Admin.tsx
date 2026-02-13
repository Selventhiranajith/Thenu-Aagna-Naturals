import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Navbar } from "@/components/Navbar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Loader2, ShieldCheck } from "lucide-react";
import { ProductsManagement } from "@/components/admin/ProductsManagement";
import { OrdersManagement } from "@/components/admin/OrdersManagement";
import { UsersManagement } from "@/components/admin/UsersManagement";
import { BlogsManagement } from "@/components/admin/BlogsManagement";
import ClinicManagement from "@/components/admin/ClinicManagement";

const Admin = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkAdmin = async () => {
      // If not logged in → go to auth
      if (!user) {
        navigate("/auth");
        return;
      }

      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();

      // Not admin or error → silently go home
      if (error || !data) {
        setIsAdmin(false);
        setChecking(false);
        navigate("/");
        return;
      }

      // Is admin ✅
      setIsAdmin(true);
      setChecking(false);
    };

    checkAdmin();
  }, [user, navigate]);

  if (checking) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-50/70 via-background to-muted/40 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-xs md:text-sm text-muted-foreground">
            Checking admin access…
          </p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }
  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/70 via-background to-muted/40">
      <Navbar />

      <div className="container mx-auto px-4 py-8 max-w-6xl">
       {/* Header */}
<div className="mb-10 relative">

  {/* Soft Background Glow */}
  <div className="absolute -top-8 -left-10 w-40 h-40 bg-emerald-200/40 blur-3xl rounded-full pointer-events-none"></div>
  <div className="absolute -top-6 right-0 w-32 h-32 bg-emerald-100/40 blur-3xl rounded-full pointer-events-none"></div>

  <div className="relative flex flex-col md:flex-row md:items-end md:justify-between gap-6">

    {/* Left Section */}
    <div className="space-y-2">

      {/* Premium Admin Badge */}
      <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-md px-5 py-1.5 rounded-full 
      border border-emerald-200 shadow-sm text-xs font-semibold text-emerald-700">
        <ShieldCheck className="h-4 w-4 text-emerald-600" />
        Admin Access • Aagna Naturals
      </div>

      {/* Heading */}
      <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-emerald-900">
        Admin Panel
      </h1>

      {/* Decorative Divider */}
      <div className="h-[3px] w-24 bg-gradient-to-r from-emerald-500 to-emerald-300 rounded-full mb-2"></div>

      {/* Subtitle */}
      <p className="text-sm md:text-base text-muted-foreground max-w-lg">
        Manage products, orders, users, blogs, and clinic treatments from a single unified dashboard.
      </p>
    </div>

    {/* Right Section — Logged-in info */}
    {user?.email && (
      <div className="flex items-center">
        <span className="inline-flex items-center gap-2 bg-white/70 backdrop-blur px-4 py-1.5 rounded-full 
        text-xs md:text-sm text-emerald-900 border border-emerald-200 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
          Logged in as:
          <span className="font-semibold">{user.email}</span>
        </span>
      </div>
    )}
  </div>
</div>

        {/* Tabs + Content */}
        <div className="bg-white/95 rounded-2xl shadow-[var(--shadow-card)] border border-emerald-50 p-4 md:p-6">
          <Tabs defaultValue="products" className="w-full">
            {/* ⭐ Reduced from 7 → 5 columns (unchanged) */}
            <TabsList className="grid w-full grid-cols-5 bg-muted/60 rounded-xl p-1 mb-4">
              <TabsTrigger
                value="products"
                className="text-xs md:text-sm px-1 md:px-2"
              >
                Products
              </TabsTrigger>
              <TabsTrigger
                value="orders"
                className="text-xs md:text-sm px-1 md:px-2"
              >
                Orders
              </TabsTrigger>
              <TabsTrigger
                value="users"
                className="text-xs md:text-sm px-1 md:px-2"
              >
                Users
              </TabsTrigger>
              <TabsTrigger
                value="blogs"
                className="text-xs md:text-sm px-1 md:px-2"
              >
                Blogs
              </TabsTrigger>
              <TabsTrigger
                value="clinic"
                className="text-xs md:text-sm px-1 md:px-2"
              >
                Clinic
              </TabsTrigger>
            </TabsList>

            <div className="mt-4">
              <TabsContent value="products" className="mt-0">
                <ProductsManagement />
              </TabsContent>

              <TabsContent value="orders" className="mt-0">
                <OrdersManagement />
              </TabsContent>

              <TabsContent value="users" className="mt-0">
                <UsersManagement />
              </TabsContent>

              <TabsContent value="blogs" className="mt-0">
                <BlogsManagement />
              </TabsContent>

              {/* ⭐ New Clinic page (Admin insert treatments) */}
              <TabsContent value="clinic" className="mt-0">
                <ClinicManagement />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Admin;
