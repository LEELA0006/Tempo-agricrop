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
    fullName: string,
    role: string,
  ) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: any }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (
    email: string,
    password: string,
    fullName: string,
    role: string,
  ) => {
    try {
      // Validate role against allowed values
      const allowedRoles = [
        "Admin",
        "Manager",
        "Worker",
        "Vendor",
        "Analytics Viewer",
      ];
      if (!allowedRoles.includes(role)) {
        return {
          error: {
            message: "Invalid role selected. Please choose a valid role.",
          },
        };
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role: role,
          },
        },
      });

      if (error) {
        console.error("Signup error:", error);
        // Provide user-friendly error messages
        if (error.message.includes("User already registered")) {
          return {
            error: {
              message:
                "An account with this email already exists. Please try logging in instead.",
            },
          };
        }
        if (error.message.includes("Password should be at least")) {
          return {
            error: { message: "Password must be at least 6 characters long." },
          };
        }
        if (error.message.includes("Invalid email")) {
          return { error: { message: "Please enter a valid email address." } };
        }
        return {
          error: {
            message:
              error.message || "Failed to create account. Please try again.",
          },
        };
      }

      return { error: null };
    } catch (err) {
      console.error("Unexpected signup error:", err);
      return {
        error: { message: "An unexpected error occurred. Please try again." },
      };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error("Signin error:", error);
        // Provide user-friendly error messages
        if (error.message.includes("Invalid login credentials")) {
          return {
            error: {
              message:
                "Invalid email or password. Please check your credentials and try again.",
            },
          };
        }
        if (error.message.includes("Email not confirmed")) {
          return {
            error: {
              message:
                "Please check your email and click the confirmation link before signing in.",
            },
          };
        }
        return {
          error: {
            message: error.message || "Failed to sign in. Please try again.",
          },
        };
      }

      return { error: null };
    } catch (err) {
      console.error("Unexpected signin error:", err);
      return {
        error: { message: "An unexpected error occurred. Please try again." },
      };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const resetPassword = async (email: string) => {
    try {
      const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        console.error("Password reset error:", error);
        if (error.message.includes("User not found")) {
          return {
            error: { message: "No account found with this email address." },
          };
        }
        return {
          error: {
            message:
              error.message || "Failed to send reset email. Please try again.",
          },
        };
      }

      return { error: null };
    } catch (err) {
      console.error("Unexpected password reset error:", err);
      return {
        error: { message: "An unexpected error occurred. Please try again." },
      };
    }
  };

  const value = {
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut,
    resetPassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
