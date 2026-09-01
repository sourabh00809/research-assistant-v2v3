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
    <div className="flex min-h-screen items-center justify-center bg-[hsl(var(--background))] px-6">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase opacity-50">
            Research Assistant 02
          </p>
          <h1 className="mt-2 font-display text-[30px] font-bold tracking-[-0.03em]">
            Sign in to <span className="italic font-normal">continue</span>
          </h1>
          <p className="mt-2 font-mono text-xs opacity-50">Citation-grounded workspace</p>
        </div>
        <AuthCard />
        <p className="mt-6 text-center font-mono text-[11px] opacity-40">
          <a href="/" className="underline hover:opacity-100">← Back to site</a>
        </p>
      </div>
    </div>
  );
}
