"use client";

import { initClient, createClient } from "../lib/supabase/client";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { setTokenProvider } from "../lib/api";

interface AuthUser {
  id: string;
  email: string;
  primaryEmailAddress?: { emailAddress: string };
  user_metadata?: { name?: string };
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoaded: boolean;
  isSignedIn: boolean;
  getToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoaded: false,
  isSignedIn: false,
  getToken: async () => null,
});

function toAuthUser(u: { id: string; email?: string | null } | null): AuthUser | null {
  if (!u) return null;
  return {
    id: u.id,
    email: u.email ?? "",
    primaryEmailAddress: u.email ? { emailAddress: u.email } : undefined,
  };
}

function TokenSetter() {
  const { getToken } = useAuth();
  useEffect(() => {
    setTokenProvider(getToken);
  }, [getToken]);
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    let subscription: { unsubscribe: () => void } | undefined;

    initClient().then(() => {
      if (cancelled) return;
      const supabase = createClient();
      if (!supabase) {
        setIsLoaded(true);
        return;
      }
      supabase.auth.getSession().then(({ data: { session } }: any) => {
        if (cancelled) return;
        setUser(toAuthUser(session?.user ?? null));
        setIsLoaded(true);
      });
      const { data } = supabase.auth.onAuthStateChange((_event: any, session: any) => {
        setUser(toAuthUser(session?.user ?? null));
        setIsLoaded(true);
        router.refresh();
      });
      subscription = data.subscription;
    });

    return () => {
      cancelled = true;
      subscription?.unsubscribe();
    };
  }, [router]);

  const getToken = async () => {
    const supabase = createClient();
    if (!supabase) return null;
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token ?? null;
  };

  return (
    <AuthContext.Provider value={{ user, isLoaded, isSignedIn: !!user, getToken }}>
      <TokenSetter />
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

export const useUser = () => {
  const { user } = useContext(AuthContext);
  return { user, isLoaded: useContext(AuthContext).isLoaded, isSignedIn: !!user };
};
