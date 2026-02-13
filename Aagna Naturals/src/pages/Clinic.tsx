import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Navbar } from "@/components/Navbar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Phone,
  Mail,
  Calendar,
  Clock,
  MapPin,
  MessageCircle,
} from "lucide-react";

// ---------------------------------------------
// ⭐ SAFE SIMPLE TYPE
// ---------------------------------------------
type ClinicService = {
  id: string;
  name: string;
  description: string | null;
  benefits: string | null;
  available_days: string | null;
  available_time: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  media_url: string | null;
  is_active: boolean | null;
  created_at: string | null;
  updated_at: string | null;
};

const Clinic = () => {
  const { data: services, isLoading } = useQuery({
    queryKey: ["clinic-services"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("clinic_services")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (error) throw error;

      return data as ClinicService[];
    },
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-emerald-50/40">
      <Navbar />

      <main className="container mx-auto px-4 py-10">
        <div className="max-w-6xl mx-auto space-y-12">
          {/* HEADER */}
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-1 text-xs font-medium text-emerald-800 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
              Aagna Naturals Ayurvedic Clinic
            </div>

            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-emerald-900">
              Clinic Treatments
            </h1>
            <p className="text-muted-foreground text-sm md:text-lg max-w-2xl mx-auto">
              Explore our Ayurvedic treatments for detox, pain relief,
              rejuvenation and balanced lifestyle healing.
            </p>

            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {["🌿 Panchakarma therapies", "🧘 Personalized plans", "📍 In-clinic care"].map(
                (i) => (
                  <span
                    key={i}
                    className="rounded-full bg-white/90 px-3 py-1 text-xs md:text-sm border shadow-sm"
                  >
                    {i}
                  </span>
                )
              )}
            </div>
          </div>

          {/* LOADING SKELETON */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Card
                  key={i}
                  className="animate-pulse rounded-2xl overflow-hidden border bg-white/80 shadow"
                >
                  <div className="h-48 bg-muted" />
                  <CardHeader>
                    <div className="h-6 bg-muted rounded mb-2" />
                    <div className="h-4 bg-muted rounded w-2/3" />
                  </CardHeader>
                  <CardContent>
                    <div className="h-4 bg-muted rounded mb-2" />
                    <div className="h-4 bg-muted rounded w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            /* GRID */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {services?.map((item) => (
                <Card
                  key={item.id}
                  className="rounded-2xl overflow-hidden backdrop-blur bg-white/80 border border-emerald-100 shadow-[0_4px_20px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 flex flex-col"
                >
                  {/* MEDIA */}
                  {item.media_url && (
                    <div className="relative h-52 overflow-hidden">
                      {item.media_url?.toLowerCase().endsWith(".mp4") ? (
                        <video
                          src={item.media_url}
                          controls
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <img
                          src={item.media_url}
                          alt={item.name}
                          className="w-full h-full rounded-none object-cover transition-transform duration-500 hover:scale-105"
                        />
                      )}

                      <span className="absolute top-3 left-3 rounded-full bg-black/60 px-3 py-1 text-[11px] font-medium text-white shadow backdrop-blur">
                        Ayurvedic Treatment
                      </span>
                    </div>
                  )}

                  <CardHeader className="space-y-3 pb-2">
                    <CardTitle className="text-lg font-semibold">
                      {item.name}
                    </CardTitle>

                    {item.description && (
                      <CardDescription className="text-sm md:text-base whitespace-pre-wrap text-muted-foreground">
                        {item.description}
                      </CardDescription>
                    )}
                  </CardHeader>

                  <CardContent className="space-y-4 pb-5 flex-1 flex flex-col">
                    {/* BENEFITS */}
                    {item.benefits && (
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap rounded-xl bg-emerald-50 px-3 py-2 border border-emerald-100">
                        <span className="font-semibold text-foreground">
                          Benefits:
                        </span>
                        {"\n"}
                        {item.benefits}
                      </p>
                    )}

                    {/* DAYS & TIME */}
                    <div className="space-y-2 text-sm">
                      {item.available_days && (
                        <div className="flex items-start gap-2">
                          <Calendar className="h-4 w-4 text-emerald-600 mt-0.5" />
                          <span className="whitespace-pre-wrap">
                            {item.available_days}
                          </span>
                        </div>
                      )}

                      {item.available_time && (
                        <div className="flex items-start gap-2">
                          <Clock className="h-4 w-4 text-emerald-600 mt-0.5" />
                          <span className="whitespace-pre-wrap">
                            {item.available_time}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* CONTACT */}
                    <div className="space-y-2 text-sm pt-3 border-t border-dashed border-muted">
                      {item.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-emerald-600" />
                          <span>{item.phone}</span>
                        </div>
                      )}

                      {item.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-emerald-600" />
                          <span>{item.email}</span>
                        </div>
                      )}

                      {item.address && (
                        <div className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 text-emerald-600 mt-0.5" />
                          <span className="whitespace-pre-wrap">
                            {item.address}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* BUTTONS */}
                    <div className="grid grid-cols-2 gap-3 pt-4">
                      {item.phone && (
                        <Button
                          className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white"
                          onClick={() => window.open(`tel:${item.phone}`)}
                        >
                          <Phone className="mr-2 h-4 w-4" />
                          Call
                        </Button>
                      )}

                      {item.phone && (
                        <Button
                          className="w-full rounded-xl bg-green-600 hover:bg-green-700 text-white"
                          onClick={() =>
                            window.open(
                              `https://wa.me/${item.phone.replace(/\D/g, "")}`
                            )
                          }
                        >
                          <MessageCircle className="mr-2 h-4 w-4" />
                          WhatsApp
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Clinic;
