"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Wordmark } from "../../../components/Brand";

export default function ProjectError({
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
    <div className="flex min-h-screen items-center justify-center bg-canvas px-6 py-16">
      <div className="panel w-full max-w-lg p-7 text-center">
        <div className="flex justify-center">
          <Wordmark />
        </div>
        <p className="kicker mt-8">Project error</p>
        <h1 className="mt-3 font-display text-[32px] leading-tight tracking-[-0.03em] text-ink">
          Failed to load this project
        </h1>
        <p className="mx-auto mt-3 max-w-[46ch] text-[12px] leading-relaxed text-ink2">
          {error.message || "An unexpected error occurred while loading the project."}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <button type="button" onClick={reset} className="btn btn-primary">
            <RotateCcw className="h-3.5 w-3.5" />
            Try again
          </button>
          <Link href="/projects" className="btn btn-secondary">
            All projects
          </Link>
        </div>
      </div>
    </div>
  );
}
