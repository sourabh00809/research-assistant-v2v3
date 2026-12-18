"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Wordmark } from "../components/Brand";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-canvas px-6 py-16">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.35]" aria-hidden="true" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-radial-fade blur-2xl" aria-hidden="true" />

      <div className="relative w-full max-w-lg text-center">
        <div className="flex justify-center">
          <Wordmark />
        </div>

        <p className="kicker mt-10">Runtime error</p>
        <h1 className="mt-3 font-display text-[40px] leading-[1.02] tracking-[-0.04em] text-ink sm:text-[52px]">
          Something broke in the instrument.
        </h1>
        <p className="mx-auto mt-4 max-w-[48ch] text-[13px] leading-relaxed text-ink2">
          {error.message || "An unexpected error occurred while rendering this view."}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          <button type="button" onClick={reset} className="btn btn-primary">
            <RotateCcw className="h-3.5 w-3.5" />
            Try again
          </button>
          <Link href="/dashboard" className="btn btn-secondary">
            Back to overview
          </Link>
        </div>

        <p className="mt-8 border-t border-hairline-soft pt-4 font-mono text-[8px] uppercase tracking-[0.14em] text-ink3">
          If this persists, check the backend connection and logs.
        </p>
      </div>
    </div>
  );
}
