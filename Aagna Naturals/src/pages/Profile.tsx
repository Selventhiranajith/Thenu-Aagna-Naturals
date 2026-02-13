import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { User, Phone, MapPin, Mail } from "lucide-react";

interface ProfileData {
  name: string;
  phone: string;
  address: string;
}

const Profile = () => {
  const { user } = useAuth();

  const [profile, setProfile] = useState<ProfileData>({
    name: "",
    phone: "",
    address: "",
  });

  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    if (!user) return;

    const loadProfile = async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("name, phone, address")
        .eq("id", user.id)
        .single();

      if (data) {
        // ✅ Found row in profiles table
        setProfile({
          name: data.name,
          phone: data.phone,
          address: data.address,
        });
      } else {
        // ❗No row in profiles → fallback from auth user_metadata
        const meta: any = user.user_metadata || {};
        setProfile({
          name: meta.name || meta.full_name || "",
          phone: meta.phone || "",
          address: meta.address || "",
        });
      }
    };

    loadProfile();
  }, [user]);

  const updateProfile = async () => {
    if (!user) return;

    const { error } = await supabase
      .from("profiles")
      .upsert({
        id: user.id, // 👈 important: primary key for insert/update
        name: profile.name,
        phone: profile.phone,
        address: profile.address,
        updated_at: new Date().toISOString(),
      });

    if (error) {
      toast.error("Error updating profile");
      return;
    }

    toast.success("Profile updated successfully!");
    setEditMode(false);
  };

  // UI-only: avatar initial
  const avatarInitial = useMemo(() => {
    if (profile.name?.trim()) return profile.name.trim().charAt(0).toUpperCase();
    if (user?.email) return user.email.charAt(0).toUpperCase();
    return "A";
  }, [profile.name, user]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/70 via-background to-muted/40">
      <div className="container mx-auto max-w-xl px-4 py-10">
        {/* Page title */}
        <div className="mb-6 text-center space-y-2">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            My Profile
          </h1>
          <p className="text-sm md:text-base text-muted-foreground">
            View and update your basic details used for orders & clinic bookings.
          </p>
        </div>

        <Card className="shadow-lg border border-emerald-50/80 rounded-2xl bg-white/90 backdrop-blur">
          <CardHeader className="pb-4">
            <div className="flex flex-col items-center text-center gap-3">
              {/* Avatar */}
              <div className="relative">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-white text-2xl font-semibold shadow-md">
                  {avatarInitial}
                </div>
                <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-400 border-2 border-white" />
              </div>

              <div className="space-y-1">
                <CardTitle className="text-xl font-semibold">
                  {profile.name || "Your Name"}
                </CardTitle>
                <p className="text-xs md:text-sm text-muted-foreground">
                  {user?.email || "No email available"}
                </p>
              </div>

              {/* Status pills */}
              <div className="flex flex-wrap justify-center gap-2 text-[11px] md:text-xs">
                <span className="rounded-full bg-emerald-50 text-emerald-700 px-3 py-1 border border-emerald-100">
                  Account Active
                </span>
                <span className="rounded-full bg-slate-50 text-slate-700 px-3 py-1 border border-slate-100">
                  Personal Details
                </span>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 pt-2">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <User className="h-4 w-4 text-emerald-600" />
                Full Name
              </label>
              <Input
                disabled={!editMode}
                className="h-11"
                value={profile.name}
                onChange={(e) =>
                  setProfile({ ...profile, name: e.target.value })
                }
                placeholder="Enter your name"
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Mail className="h-4 w-4 text-emerald-600" />
                Email
              </label>
              <Input
                disabled
                className="h-11 bg-gray-100"
                value={user?.email || ""}
                placeholder="Enter your email"
              />
              <p className="text-[11px] text-muted-foreground">
                Email is used for login and notifications. It can’t be edited here.
              </p>
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Phone className="h-4 w-4 text-emerald-600" />
                Phone Number
              </label>
              <Input
                disabled={!editMode}
                className="h-11"
                value={profile.phone}
                onChange={(e) =>
                  setProfile({ ...profile, phone: e.target.value })
                }
                placeholder="Enter your phone number"
              />
            </div>

            {/* Address */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <MapPin className="h-4 w-4 text-emerald-600" />
                Address
              </label>
              <Input
                disabled={!editMode}
                className="h-11"
                value={profile.address}
                onChange={(e) =>
                  setProfile({ ...profile, address: e.target.value })
                }
                placeholder="Enter your address"
              />
              <p className="text-[11px] text-muted-foreground">
                Your address helps us with faster delivery & accurate clinic records.
              </p>
            </div>

            {/* Buttons */}
            <div className="pt-3 flex flex-col gap-3">
              {!editMode ? (
                <Button
                  className="w-full h-11 text-base rounded-full"
                  onClick={() => setEditMode(true)}
                >
                  Edit Profile
                </Button>
              ) : (
                <Button
                  className="w-full h-11 text-base rounded-full"
                  onClick={updateProfile}
                >
                  Save Changes
                </Button>
              )}

              {/* Info note */}
              <p className="text-[11px] text-center text-muted-foreground">
                These details are used only inside Aagna Naturals for orders,
                appointments, and secure communication.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Profile;
