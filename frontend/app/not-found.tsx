import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Wordmark } from "../components/Brand";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-canvas px-6 py-16">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.35]" aria-hidden="true" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-radial-fade blur-2xl" aria-hidden="true" />

      <div className="relative w-full max-w-lg text-center">
        <div className="flex justify-center">
          <Wordmark />
        </div>

        <p className="mt-12 font-display text-[110px] leading-none tracking-[-0.06em] text-ink3 sm:text-[140px]">
          404
        </p>
        <h1 className="mt-2 font-display text-[32px] leading-tight tracking-[-0.03em] text-ink sm:text-[40px]">
          This page is not in the graph.
        </h1>
        <p className="mx-auto mt-3 max-w-[44ch] text-[13px] leading-relaxed text-ink2">
          The route may have moved, or the investigation it pointed to no longer exists.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          <Link href="/dashboard" className="btn btn-primary">
            <Compass className="h-3.5 w-3.5" />
            Go to overview
          </Link>
          <Link href="/projects" className="btn btn-secondary">
            <ArrowLeft className="h-3.5 w-3.5" />
            Browse projects
          </Link>
        </div>
      </div>
    </div>
  );
}
