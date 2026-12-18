"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "../../components/AuthProvider";
import AuthCard from "../../components/AuthCard";
import { LoadingSpinner } from "../../components/ui";
import { Wordmark } from "../../components/Brand";

export default function LoginPage() {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      router.replace("/projects");
    }
  }, [isLoaded, isSignedIn, router]);

  if (isLoaded && isSignedIn) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <LoadingSpinner text="Opening your workspace..." />
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <LoadingSpinner text="Preparing your workspace..." />
      </div>
    );
  }

  return (
    <div className="grid min-h-screen bg-canvas lg:grid-cols-[1.04fr_1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-hairline bg-canvas2 p-10 lg:flex xl:p-14">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-30" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -left-40 bottom-[-20%] h-[620px] w-[620px] rounded-full opacity-60 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, color-mix(in srgb, var(--accent) 12%, transparent), transparent 68%)",
          }}
          aria-hidden="true"
        />

        <div className="relative">
          <Wordmark tagline />
        </div>

        <div className="relative max-w-[520px]">
          <p className="kicker">Research intelligence</p>
          <h1 className="mt-5 font-display text-[58px] leading-[0.9] tracking-[-0.045em] text-ink xl:text-[70px]">
            Every discovery begins with a{" "}
            <em className="italic text-accent">better question.</em>
          </h1>
          <p className="mt-6 max-w-[42ch] text-[13px] leading-relaxed text-ink2">
            Explore literature, connect evidence, compare methodologies and turn findings into
            experiments — with the source always in view.
          </p>

          <div className="mt-10 grid max-w-[380px] grid-cols-3 gap-4 border-t border-hairline pt-5">
            {[
              { v: "06", l: "sources" },
              { v: "01", l: "evidence model" },
              { v: "∞", l: "paths" },
            ].map((item) => (
              <div key={item.l}>
                <p className="font-display text-[24px] leading-none text-ink">{item.v}</p>
                <p className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.14em] text-ink3">{item.l}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative max-w-[420px] border-t border-hairline pt-5">
          <p className="font-display text-[20px] italic leading-snug text-ink2">
            “If you can’t inspect the source, the claim is not finished.”
          </p>
          <p className="mt-3 font-mono text-[8px] uppercase tracking-[0.18em] text-ink3">
            Synora design principle
          </p>
        </div>
      </aside>

      <main className="flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-[420px]">
          <div className="mb-9 lg:hidden">
            <Wordmark />
          </div>

          <p className="kicker">Welcome back</p>
          <h2 className="mt-3 font-display text-[40px] leading-[0.98] tracking-[-0.035em] text-ink">
            Sign in to <em className="italic text-accent">continue.</em>
          </h2>
          <p className="mt-3 text-[12px] leading-relaxed text-ink2">
            Return to your investigations, evidence and experiment plans.
          </p>

          <div className="mt-7">
            <AuthCard />
          </div>

          <div className="mt-6 flex items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-ink3 transition hover:text-ink2"
            >
              <ArrowLeft className="h-3 w-3" />
              Back to site
            </Link>
            <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-ink3">
              Research intelligence, connected.
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
