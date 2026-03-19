import { createContext, useContext, useEffect, useMemo, useState } from "react";
import supabase from "../supabaseClient";
import type { Session, User } from "@supabase/supabase-js";

type AuthCtx = {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signup: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; created?: boolean; error?: string }>;
  signupGoogle: () => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initial session load
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
      return session;
    }).then((session) => {
      // Ensure bingo card exists for the user on initial load
      if (session?.user) {
        supabase.rpc('ensure_user_bingo_card', {
          in_user_id: session.user.id
        }).then(({ data: bingoCardData, error }) => {
          if (error) {
            console.error("Error ensuring bingo card is created:", error.message);
          }
          if (bingoCardData) {
            console.log("Bingo card ensured for user:", bingoCardData);
            localStorage.setItem(`bingo_card_id`, JSON.stringify(bingoCardData));
          }
        });
      }
    });

    // Listen for auth changes (login, logout, token refresh)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signup = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; created?: boolean; error?: string }> => {
    try {
      const { data, error } = await supabase.auth.signUp({ email, password });

      if (error) {
        console.error("Signup failed:", error.message);
        return { success: false, error: error.message };
      }

      if (!data?.user) {
        return { success: false, error: "Sign-up failed. No user data." };
      }

      // If identities exist, signup was successful
      if (data.user.identities && data.user.identities.length > 0) {
        console.log("Sign-up successful!");
        const { data: bingoCardData, error } = await supabase.rpc('ensure_user_bingo_card', {
          user_id: data.user.id
        });
        if (error) {
          console.error("Error ensuring bingo card is created:", error.message);
        }
        if (bingoCardData) {
          console.log("Bingo card created for user:", bingoCardData);
        }
        return { success: true, created: true }; // Newly created user
      }

      // Fallback: email exists → attempt sign-in
      // console.log("Email already exists, signing in existing user...");
      const signInResponse = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInResponse.error) {
        return { success: false, error: signInResponse.error.message };
      }

      console.log("Existing user signed in successfully!");
      return { success: true, created: false }; // Existing user
    } catch (err) {
      console.error("Unexpected signup error:", err);
      return { success: false, error: "Something went wrong." };
    }
  };

  const signupGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/me`,
      },
    });

    if (error) {
      console.error("Google sign-in error:", error.message);
    }
  };

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      console.error("Login failed:", error.message);
      return false;
    }
    return true;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, session, loading, signup, signupGoogle, login, logout }),
    [user, session, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
