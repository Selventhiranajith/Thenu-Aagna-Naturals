import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Loader2, ArrowLeft } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/lib/supabase";

const signUpSchema = z.object({
  name: z.string().trim().nonempty({ message: "Name is required" }).max(100),
  email: z.string().trim().email({ message: "Invalid email" }).max(255),
  phone: z.string().trim().nonempty({ message: "Phone is required" }).max(20),
  address: z
    .string()
    .trim()
    .nonempty({ message: "Address is required" })
    .max(500),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters" })
    .max(100),
});

const signInSchema = z.object({
  email: z.string().trim().email({ message: "Invalid email" }).max(255),
  password: z.string().nonempty({ message: "Password is required" }),
});

const profileSchema = signUpSchema.pick({
  name: true,
  phone: true,
  address: true,
});

const Auth = () => {
  const { signUp, signIn, user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<null | "google">(null);

  const [signUpData, setSignUpData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    password: "",
  });
  const [signInData, setSignInData] = useState({
    email: "",
    password: "",
  });

  const [showProfileForm, setShowProfileForm] = useState(false);
  const [profileData, setProfileData] = useState({
    name: "",
    phone: "",
    address: "",
  });
  const [profileSaving, setProfileSaving] = useState(false);

  useEffect(() => {
    if (!user) return;

    const meta: any = user.user_metadata || {};
    const existingName = meta.name || meta.full_name || "";
    const existingPhone = meta.phone || "";
    const existingAddress = meta.address || "";

    if (!existingName || !existingPhone || !existingAddress) {
      setShowProfileForm(true);
      setProfileData({
        name: existingName,
        phone: existingPhone,
        address: existingAddress,
      });
    } else {
      navigate("/");
    }
  }, [user, navigate]);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const validated = signUpSchema.parse(signUpData);

      // 1️⃣ Auth signup (AuthContext -> only { error } return)
      const { error } = await signUp(validated.email, validated.password, {
        name: validated.name,
        phone: validated.phone,
        address: validated.address,
      });

      if (error) {
        if (error.message.includes("already registered")) {
          toast.error("This email is already registered. Please sign in instead.");
        } else {
          toast.error(error.message);
        }
        return;
      }

      // 2️⃣ Get current user from Supabase (for id)
      const {
        data: { user: currentUser },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        console.error("getUser error:", userError);
      }

      // 3️⃣ Upsert into profiles table
      if (currentUser) {
        const { error: profileError } = await supabase.from("profiles").upsert({
          id: currentUser.id,
          name: validated.name,
          phone: validated.phone,
          address: validated.address,
          updated_at: new Date().toISOString(),
        });

        if (profileError) {
          console.error("profiles upsert error:", profileError);
          toast.error("Account created, but failed to save profile details.");
        }
      }

      toast.success("Account created successfully!");
      navigate("/");
    } catch (err) {
      if (err instanceof z.ZodError) {
        toast.error(err.errors[0].message);
      } else {
        toast.error("Failed to create account");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const validated = signInSchema.parse(signInData);
      const { error } = await signIn(validated.email, validated.password);

      if (error) {
        if (error.message.includes("Invalid")) {
          toast.error("Invalid email or password");
        } else {
          toast.error(error.message);
        }
      } else {
        toast.success("Signed in successfully!");
        navigate("/");
      }
    } catch (err) {
      if (err instanceof z.ZodError) {
        toast.error(err.errors[0].message);
      } else {
        toast.error("Failed to sign in");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthSignIn = async () => {
    try {
      setSocialLoading("google");

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth`,
        },
      });

      if (error) {
        toast.error(error.message || "Failed to sign in with Google");
      }
    } catch (err) {
      toast.error("Failed to start Google sign-in");
    } finally {
      setSocialLoading(null);
    }
  };

  const handleCompleteProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    try {
      const validated = profileSchema.parse(profileData);

      // 1️⃣ update auth metadata
      const { error } = await supabase.auth.updateUser({
        data: {
          name: validated.name,
          phone: validated.phone,
          address: validated.address,
        },
      });

      if (error) {
        toast.error(error.message || "Failed to save profile details");
        setProfileSaving(false);
        return;
      }

      // 2️⃣ also sync profiles table
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser();

      if (currentUser) {
        const { error: profileError } = await supabase.from("profiles").upsert({
          id: currentUser.id,
          name: validated.name,
          phone: validated.phone,
          address: validated.address,
          updated_at: new Date().toISOString(),
        });

        if (profileError) {
          console.error("profiles upsert error:", profileError);
          toast.error("Profile updated, but failed to save details.");
          setProfileSaving(false);
          return;
        }
      }

      toast.success("Profile updated successfully!");
      setShowProfileForm(false);
      navigate("/");
    } catch (err) {
      if (err instanceof z.ZodError) {
        toast.error(err.errors[0].message);
      } else {
        toast.error("Failed to save profile details");
      }
    } finally {
      setProfileSaving(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-gradient-to-br from-emerald-50 via-background to-muted p-4">
      {/* ✅ CLEAR BACK TO HOME BUTTON */}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => navigate("/")}
        className="absolute left-3 top-3 md:left-6 md:top-6 rounded-full bg-white/90 border-emerald-100 text-xs md:text-sm flex items-center gap-1 shadow-sm hover:bg-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Button>

      <Card className="w-full max-w-md shadow-[var(--shadow-soft)] rounded-2xl border border-emerald-50 bg-white/95 backdrop-blur">
        <CardHeader className="space-y-2 text-center">
          <CardTitle className="text-2xl md:text-3xl">
            {showProfileForm ? (
              <>Complete Your Profile</>
            ) : (
              <>
                Welcome to{" "}
                <span className="text-primary font-semibold">
                  Aagna Naturals
                </span>
              </>
            )}
          </CardTitle>
          <CardDescription className="text-sm">
            {showProfileForm
              ? "We need a few more details to complete your account."
              : "Sign in to your account or create a new one to continue your wellness journey."}
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-2">
          {showProfileForm ? (
            // ✅ PROFILE COMPLETION FORM (Google users / missing data)
            <form onSubmit={handleCompleteProfile} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="profile-name">Full Name</Label>
                <Input
                  id="profile-name"
                  type="text"
                  placeholder="Enter your name"
                  value={profileData.name}
                  onChange={(e) =>
                    setProfileData({ ...profileData, name: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-phone">Phone</Label>
                <Input
                  id="profile-phone"
                  type="tel"
                  placeholder="Enter your phone number"
                  value={profileData.phone}
                  onChange={(e) =>
                    setProfileData({ ...profileData, phone: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-address">Address</Label>
                <Input
                  id="profile-address"
                  type="text"
                  placeholder="Enter your address"
                  value={profileData.address}
                  onChange={(e) =>
                    setProfileData({ ...profileData, address: e.target.value })
                  }
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={profileSaving}
              >
                {profileSaving && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Save & Continue
              </Button>
            </form>
          ) : (
            // ✅ ORIGINAL SIGN IN / SIGN UP LOGIC UNCHANGED
            <Tabs defaultValue="signin" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="signin">Sign In</TabsTrigger>
                <TabsTrigger value="signup">Sign Up</TabsTrigger>
              </TabsList>

              {/* SIGN IN TAB */}
              <TabsContent value="signin">
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signin-email">Email</Label>
                    <Input
                      id="signin-email"
                      type="email"
                      placeholder="Enter your email"
                      value={signInData.email}
                      onChange={(e) =>
                        setSignInData({
                          ...signInData,
                          email: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signin-password">Password</Label>
                    <Input
                      id="signin-password"
                      type="password"
                      placeholder="Password here"
                      value={signInData.password}
                      onChange={(e) =>
                        setSignInData({
                          ...signInData,
                          password: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Sign In
                  </Button>
                </form>
                <div className="text-right">
  <button
    type="button"
    onClick={() => navigate("/forgot-password")}
    className="text-sm text-primary underline"
  >
    Forgot Password?
  </button>
</div>


                {/* Social login section (Sign In) */}
                <div className="mt-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="h-px bg-muted flex-1" />
                    <span className="text-xs text-muted-foreground uppercase">
                      Or continue with
                    </span>
                    <div className="h-px bg-muted flex-1" />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full flex items-center justify-center gap-2"
                    onClick={handleOAuthSignIn}
                    disabled={socialLoading !== null}
                  >
                    {socialLoading === "google" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <img
                        src="https://www.svgrepo.com/show/475656/google-color.svg"
                        alt="Google"
                        className="h-4 w-4"
                      />
                    )}
                    Continue with Google
                  </Button>
                </div>
              </TabsContent>

              {/* SIGN UP TAB */}
              <TabsContent value="signup">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="Enter your name"
                      value={signUpData.name}
                      onChange={(e) =>
                        setSignUpData({ ...signUpData, name: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      value={signUpData.email}
                      onChange={(e) =>
                        setSignUpData({ ...signUpData, email: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="Enter your phone number"
                      value={signUpData.phone}
                      onChange={(e) =>
                        setSignUpData({ ...signUpData, phone: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Input
                      id="address"
                      type="text"
                      placeholder="Enter your address"
                      value={signUpData.address}
                      onChange={(e) =>
                        setSignUpData({
                          ...signUpData,
                          address: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="Create your password"
                      value={signUpData.password}
                      onChange={(e) =>
                        setSignUpData({
                          ...signUpData,
                          password: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Create Account
                  </Button>
                </form>

                

                {/* Social login on Sign Up tab as well */}
                <div className="mt-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="h-px bg-muted flex-1" />
                    <span className="text-xs text-muted-foreground uppercase">
                      Or continue with
                    </span>
                    <div className="h-px bg-muted flex-1" />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full flex items-center justify-center gap-2"
                    onClick={handleOAuthSignIn}
                    disabled={socialLoading !== null}
                  >
                    {socialLoading === "google" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <img
                        src="https://www.svgrepo.com/show/475656/google-color.svg"
                        alt="Google"
                        className="h-4 w-4"
                      />
                    )}
                    Continue with Google
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
