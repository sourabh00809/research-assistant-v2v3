"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";

/**
 * Redirects unauthenticated visitors to the sign-in page from an effect,
 * never during render. Pages can early-return a spinner while `isLoaded`
 * is false and `null` once the redirect is in flight.
 */
export function useAuthGuard() {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.replace("/login");
    }
  }, [isLoaded, isSignedIn, router]);

  return { isLoaded, isSignedIn };
}
