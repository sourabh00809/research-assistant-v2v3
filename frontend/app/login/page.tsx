"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "../../components/AuthProvider";
import AuthCard from "../../components/AuthCard";
import { LoadingSpinner } from "../../components/ui";

export default function LoginPage() {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();

  if (isLoaded && isSignedIn) {
    router.replace("/projects");
    return null;
  }

  if (!isLoaded) return <LoadingSpinner text="Loading..." />;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--background)]">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            Research Assistant
          </p>
          <h1 className="mt-2 text-2xl font-bold text-[var(--foreground)]">
            Sign in to continue
          </h1>
        </div>
        <AuthCard />
      </div>
    </div>
  );
}
