import { useQueryClient } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { supabase } from "@/integrations/supabase/client";

type AuthState = {
  user: User | null;
  /** Display only. The database decides which gigs are unlocked. */
  isPro: boolean;
  ready: boolean;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [isPro, setIsPro] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let lastUserId: string | null = null;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const next = session?.user ?? null;
      setUser(next);
      setReady(true);
      const nextId = next?.id ?? null;
      if (nextId === lastUserId) return;
      lastUserId = nextId;
      // Defer follow-up requests: calling the backend inside this callback can stall sign-in.
      setTimeout(() => {
        void queryClient.invalidateQueries({ queryKey: ["gigs"] });
        if (!nextId) {
          setIsPro(false);
          return;
        }
        void supabase
          .from("profiles")
          .select("is_pro, pro_expires_at")
          .eq("id", nextId)
          .maybeSingle()
          .then(({ data: profile }) => {
            const expires = profile?.pro_expires_at ? new Date(profile.pro_expires_at).getTime() : null;
            setIsPro(Boolean(profile?.is_pro) && (expires === null || expires > Date.now()));
          });
      }, 0);
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient]);

  const value = useMemo<AuthState>(
    () => ({
      user,
      isPro,
      ready,
      signOut: async () => {
        await supabase.auth.signOut();
      },
    }),
    [user, isPro, ready],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
