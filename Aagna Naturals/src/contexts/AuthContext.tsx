import React, { createContext, useContext, useEffect, useState } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (
    email: string,
    password: string,
    userData: { name: string; phone: string; address: string }
  ) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (
    email: string,
    password: string,
    userData: { name: string; phone: string; address: string }
  ) => {
    const redirectUrl = `${window.location.origin}/`;

    // 1️⃣ Create auth user + store metadata (name/phone/address) in auth.user_metadata
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: userData, // 👈 goes into auth.users -> user_metadata
      },
    });

    // If auth signup failed, stop here
    if (error) {
      return { error };
    }

    // 2️⃣ Also create / update row in public.profiles table
    try {
      // try to get user from signUp response first
      let currentUser = data.user as User | null;

      // If not present (depending on email confirmation setting), fetch explicitly
      if (!currentUser) {
        const {
          data: { user: fetchedUser },
        } = await supabase.auth.getUser();
        currentUser = fetchedUser;
      }

      if (currentUser) {
        const { error: profileError } = await supabase.from("profiles").upsert({
          id: currentUser.id, // FK to auth.users(id)
          name: userData.name,
          phone: userData.phone,
          address: userData.address,
          updated_at: new Date().toISOString(),
        });

        if (profileError) {
          console.error("profiles upsert error:", profileError);
          // Auth user is created; we don't break signup, just log the issue
        }
      }
    } catch (e) {
      console.error("Unexpected error while creating profile:", e);
    }

    return { error: null };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider
      value={{ user, session, loading, signUp, signIn, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
