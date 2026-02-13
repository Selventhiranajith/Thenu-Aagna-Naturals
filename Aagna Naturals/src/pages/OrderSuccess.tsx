import { CheckCircle2, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/Navbar";
import { useNavigate } from "react-router-dom";

const OrderSuccess = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/70 via-background to-muted/40 flex flex-col">
      {/* Navbar */}
      <Navbar />

      {/* Center Content */}
      <div className="flex-grow flex items-center justify-center px-4 py-10">
        <div className="relative bg-white/95 shadow-[0_18px_45px_rgba(15,118,110,0.18)] rounded-2xl p-8 md:p-10 max-w-lg w-full text-center animate-fadeIn border border-emerald-50">
          {/* Top badge */}
          <div className="absolute -top-4 left-1/2 -translate-x-1/2">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-1 text-[11px] font-medium text-emerald-800 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Order placed successfully
            </span>
          </div>

          {/* Success Icon */}
          <div className="flex justify-center mb-6 mt-2">
            <div className="h-24 w-24 rounded-full bg-emerald-50 flex items-center justify-center shadow-inner">
              <CheckCircle2 className="h-16 w-16 text-emerald-600 drop-shadow-md animate-zoomIn" />
            </div>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold mb-3">
            Order Confirmed!
          </h1>
          <p className="text-sm md:text-base text-muted-foreground mb-4">
            Thank you for your purchase. Your order has been placed
            successfully. We will review them and contact you shortly.
          </p>

        
          {/* Only one button (same logic) */}
          <Button
            className="w-full rounded-full"
            onClick={() => navigate("/products")}
          >
            Continue Shopping
          </Button>

          {/* Small info text */}
          <p className="mt-3 text-[11px] text-muted-foreground">
            You&apos;ll receive a confirmation via phone / WhatsApp with more
            details about your delivery.
          </p>

          {/* Bag Icon Bottom */}
          <div className="flex justify-center mt-6">
            <div className="h-12 w-12 rounded-full bg-muted/60 flex items-center justify-center">
              <ShoppingBag className="h-6 w-6 text-primary/70 animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;
