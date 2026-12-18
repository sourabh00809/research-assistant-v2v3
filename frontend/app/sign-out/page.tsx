"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { initClient, createClient } from "../../lib/supabase/client";
import { Wordmark } from "../../components/Brand";
import { LoadingSpinner } from "../../components/ui";

export default function SignOutPage() {
  const router = useRouter();

  useEffect(() => {
    initClient().then(() => {
      const supabase = createClient();
      if (!supabase) {
        router.replace("/login");
        return;
      }
      supabase.auth.signOut().then(() => router.replace("/login"));
    });
  }, [router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-canvas px-6">
      <Wordmark />
      <LoadingSpinner text="Signing out..." />
      <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink3">
        Closing your research session
      </p>
    </div>
  );
}
