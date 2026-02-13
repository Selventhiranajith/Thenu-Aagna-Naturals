import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  User,
  LogOut,
  LayoutDashboard,
  Menu,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

export const Navbar = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  // 🛒 Cart count
  const { data: cartCount } = useQuery({
    queryKey: ["cart-count", user?.id],
    queryFn: async () => {
      if (!user) return 0;
      const { count } = await supabase
        .from("cart_items")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id);
      return count || 0;
    },
    enabled: !!user,
  });


  const premiumColors = [
  "text-amber-500",   // Gold
  "text-purple-500",  // Premium Purple
  "text-sky-500",     // Calm Blue
  "text-slate-900",   // Deep Black
];
const [colorIndex, setColorIndex] = useState(0);

const cycleColor = () => {
  setColorIndex((prev) => (prev + 1) % premiumColors.length);
};

  // ⭐ NEW: Check if user is admin
  const { data: isAdmin } = useQuery({
    queryKey: ["is-admin", user?.id],
    queryFn: async () => {
      if (!user) return false;

      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();

      if (error || !data) return false;
      return true;
    },
    enabled: !!user,
  });

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

return (
  <nav
    className="
      sticky top-0 z-50 w-full border-b border-emerald-100/50
      bg-white/70 backdrop-blur-2xl
      shadow-[0_1px_10px_rgba(0,0,0,0.06)]
      transition-all duration-300
    "
  >
    {/* Floating emerald gradient line */}
    <div className="absolute bottom-0 left-0 h-[2px] w-full bg-gradient-to-r from-emerald-400 via-emerald-600 to-emerald-400 opacity-70" />

    <div className="container mx-auto px-4 py-3 md:py-4">
      <div className="flex items-center justify-between gap-4">

  {/* LOGO */}
<Link
  to="/"
  className="flex items-center gap-3 group"
  onClick={cycleColor}   // ⭐ Click = color change
>
  <div
    className="
      relative rounded-full p-[2px]
      bg-gradient-to-br from-emerald-300/30 to-emerald-600/30
      group-hover:scale-105 transition-transform duration-300
    "
  >
    <img
      src="/1000083116.jpg"
      alt="Aagna Naturals Logo"
      className="
        h-10 w-10 rounded-full border border-emerald-200
        object-cover shadow-sm group-hover:shadow-lg
        transition-all
      "
    />
    <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full bg-emerald-500 border border-white shadow" />
  </div>

  <div className="flex flex-col leading-tight">
    {/* BRAND NAME */}
    <span
      className={`
        text-xl md:text-2xl font-extrabold tracking-tight transition-colors duration-500
        ${premiumColors[colorIndex]}
      `}
    >
      Aagna <span className="text-emerald-700">Naturals</span>
    </span>

    <span className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-[0.22em]">
      Ayurveda • Clinic • Store
    </span>
  </div>
</Link>

        {/* DESKTOP MENU */}
        <div className="hidden md:flex items-center gap-2 lg:gap-4">

          {/* Premium Desktop Menu Items */}
          {[
            { label: "Products", to: "/products" },
            { label: "Clinic", to: "/clinic" },
            { label: "Blog", to: "/blog" },
          ].map((item) => (
            <Link key={item.to} to={item.to}>
              <div className="relative group">
                <Button
                  variant="ghost"
                  className="
                    px-5 py-2 text-sm font-semibold rounded-full
                    hover:bg-emerald-50 hover:text-emerald-700
                    transition-all duration-300
                  "
                >
                  {item.label}
                </Button>

                {/* Premium Animated Underline */}
                <span
                  className="
                    absolute left-1/2 -bottom-0.5 h-[2px] w-0
                    bg-emerald-600 rounded-full
                    group-hover:w-full group-hover:left-0
                    transition-all duration-300
                  "
                />
              </div>
            </Link>
          ))}

          
          {/* Divider */}
          <span className="h-6 w-px bg-emerald-200 mx-2" />

          {/* AUTH MENU */}
          {user ? (
            <>
              {/* CART */}
              <Link to="/cart" className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  className="
                    rounded-full hover:bg-emerald-50 hover:scale-110
                    transition-transform
                  "
                >
                  <ShoppingCart className="h-5 w-5" />
                  {cartCount! > 0 && (
                    <Badge
                      className="
                        absolute -right-2 -top-2 h-5 w-5 p-0
                        text-[10px] bg-emerald-600 text-white
                        flex items-center justify-center rounded-full shadow
                      "
                    >
                      {cartCount}
                    </Badge>
                  )}
                </Button>
              </Link>

              {/* PROFILE MENU */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="
                      rounded-full border border-transparent
                      hover:border-emerald-300 hover:bg-emerald-50
                      hover:shadow-md transition-all hover:scale-105
                    "
                  >
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  align="end"
                  className="
                    w-52 rounded-2xl shadow-xl border border-emerald-100
                    bg-white/90 backdrop-blur-2xl animate-fade-slide
                  "
                >
                  <div className="px-3 pt-2 pb-2 text-xs text-muted-foreground border-b">
                    Signed in as{" "}
                    <span className="font-medium text-foreground">
                      {user.email}
                    </span>
                  </div>

                  <DropdownMenuItem onClick={() => navigate("/profile")}>
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </DropdownMenuItem>

                  <DropdownMenuItem onClick={() => navigate("/dashboard")}>
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
                  </DropdownMenuItem>

                  {isAdmin && (
                    <DropdownMenuItem onClick={() => navigate("/admin")}>
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      Admin Panel
                    </DropdownMenuItem>
                  )}

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    onClick={handleSignOut}
                    className="text-red-600 focus:text-red-600"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <Link to="/auth">
              <Button
                className="
                  bg-emerald-600 text-white px-6 py-2 rounded-full
                  shadow-md hover:bg-emerald-700 hover:shadow-lg
                  transition-all duration-300 hover:scale-[1.04]
                "
              >
                Sign In
              </Button>
            </Link>
          )}
        </div>

        {/* MOBILE */}
        <div className="md:hidden flex items-center gap-2">

          {/* CART */}
          {user && (
            <Link to="/cart" className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full hover:bg-emerald-50"
              >
                <ShoppingCart className="h-6 w-6" />
                {cartCount! > 0 && (
                  <Badge className="absolute -right-2 -top-2 h-5 w-5 p-0 text-[10px] bg-emerald-600 text-white rounded-full shadow">
                    {cartCount}
                  </Badge>
                )}
              </Button>
            </Link>
          )}

          {/* MOBILE DROPDOWN */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="
                  rounded-full border border-emerald-100 hover:bg-emerald-50
                  hover:scale-105 transition-transform
                "
              >
                <Menu className="h-7 w-7" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="end"
              className="
                w-48 rounded-2xl bg-white/90 backdrop-blur-2xl
                shadow-xl animate-fade-slide
              "
            >
              <DropdownMenuItem onClick={() => navigate("/products")}>
                Products
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/clinic")}>
                Clinic
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/blog")}>
                Blog
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              {user ? (
                <>
                  <DropdownMenuItem onClick={() => navigate("/profile")}>
                    Profile
                  </DropdownMenuItem>

                  <DropdownMenuItem onClick={() => navigate("/dashboard")}>
                    Dashboard
                  </DropdownMenuItem>

                  {isAdmin && (
                    <DropdownMenuItem onClick={() => navigate("/admin")}>
                      Admin Panel
                    </DropdownMenuItem>
                  )}

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    onClick={handleSignOut}
                    className="text-red-600"
                  >
                    Sign Out
                  </DropdownMenuItem>
                </>
              ) : (
                <DropdownMenuItem onClick={() => navigate("/auth")}>
                  Sign In
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  </nav>
);

};
