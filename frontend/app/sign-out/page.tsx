"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { initClient, createClient } from "../../lib/supabase/client";
import { LoadingSpinner } from "../../components/ui";

export default function SignOutPage() {
  const router = useRouter();

  useEffect(() => {
    initClient().then(() => {
      const supabase = createClient();
      if (!supabase) { router.replace("/login"); return; }
      supabase.auth.signOut().then(() => router.replace("/login"));
    });
  }, []);

  return <LoadingSpinner text="Signing out..." />;
}
