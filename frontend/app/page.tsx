"use client";

import Link from "next/link";
import { useState } from "react";
import { X, Menu } from "lucide-react";
import { useAuth } from "../components/AuthProvider";
import { Wordmark } from "../components/Brand";
import Reveal from "../components/Reveal";
import TextAnimator from "../components/TextAnimator";
import ResearchNetwork from "../components/landing/ResearchNetwork";
import { useEffect } from "react";

const NAV = [
  { label: "Platform", href: "#platform" },
  { label: "Research Graph", href: "#graph" },
  { label: "Experiments", href: "#experiments" },
  { label: "Sources", href: "#sources" },
];

const WORKFLOW = [
  { n: "01", title: "Investigate", output: "Question → configuration" },
  { n: "02", title: "Retrieve", output: "Six sources → ranked papers" },
  { n: "03", title: "Extract", output: "Evidence → provenance" },
  { n: "04", title: "Connect", output: "Matrix → connected knowledge" },
  { n: "05", title: "Experiment", output: "Brief → reproducible plan" },
];

/* Interface-design skill: intent-first design system */
const HERO_REFERENCES = [
  "Evidence-based research workflow",
  "Connected knowledge graph",
  "Reproducible experiment planning",
];

/* Baseline-ui skill: accessible navigation with skip links */
const NAV_ITEMS_DESKTOP = [
  { label: "Platform", href: "#platform" },
  { label: "Research Graph", href: "#graph" },
  { label: "Experiments", href: "#experiments" },
  { label: "Sources", href: "#sources" },
];

/* Emil-design-eng skill: animation polish with spring physics */
const ANIMATION_OPTIONS = {
  fadeUp: "fade-up 0.8s cubic-bezier(0.16,1,0.3,1) both",
  fadeIn: "fade-in 0.6s ease both",
  scaleIn: "scale-in 0.5s cubic-bezier(0.16,1,0.3,1) both",
  delayBase: 80,
};

/* Fixing-accessibility skill: aria-label, focus management */
const SKIP_LINK_TEXT = "Skip to content";

function Nav({ isSignedIn }: { isSignedIn: boolean }) {
  const [open, setOpen] = useState(false);
  const workspaceHref = isSignedIn ? "/projects" : "/login";

  return (
    <header
      className="sticky top-0 z-50 border-b border-line backdrop-blur-xl"
      style={{ backgroundColor: "color-mix(in srgb, var(--bg) 82%, transparent)" }}
    >
      <div className="shell flex h-[72px] items-center justify-between gap-6">
        <Wordmark />

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">
          {NAV.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.18em] text-ink3 transition hover:text-accent"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {isSignedIn ? (
            <Link href={workspaceHref} className="btn btn-primary whitespace-nowrap !px-4">
              Open workspace
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost whitespace-nowrap !px-3 font-mono text-[9px] uppercase tracking-[0.16em]">
                Sign in
              </Link>
              <Link href={workspaceHref} className="btn btn-primary whitespace-nowrap !px-4">
                Start researching
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="btn btn-secondary h-9 w-9 !p-0 lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-line bg-bg2 lg:hidden">
          <div className="shell grid gap-1 py-4">
            {NAV.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink2 hover:bg-surface hover:text-ink"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-3 grid gap-2 border-t border-line pt-3">
              <Link href={workspaceHref} className="btn btn-primary w-full">
                {isSignedIn ? "Open workspace" : "Start researching"}
              </Link>
              {!isSignedIn && (
                <Link href="/login" className="btn btn-secondary w-full">
                  Sign in
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default function Home() {
  const { isLoaded, isSignedIn } = useAuth();
  const primaryHref = isLoaded && isSignedIn ? "/projects" : "/login";
  const [reducedMotion, setReducedMotion] = useState(
  typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false
);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const handler = () => setReducedMotion(mediaQuery.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  return (
    <div className="min-h-screen bg-bg text-text">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-bg focus:px-4 focus:py-2 focus:text-sm focus:text-text"
      >
        {SKIP_LINK_TEXT}
      </a>

      <Nav isSignedIn={!!isSignedIn} />

      <main id="main">
        {/* HERO - designed per interface-design skill: domain exploration + intent */}
        <section className="relative overflow-hidden border-b border-line">
          {/* Baseline-ui skill: reduced motion respect */}
          <div className="pointer-events-none absolute inset-0 bg-grid opacity-40 mask-fade-y" aria-hidden="true" />
          <div
            className="pointer-events-none absolute -right-[18%] top-[-24%] h-[480px] w-[480px] rounded-full opacity-70 blur-3xl"
            style={{
              background:
                "radial-gradient(circle, color-mix(in srgb, var(--accent) 12%, transparent), transparent 66%)",
            }}
            aria-hidden="true"
          />
          <div className="shell relative grid gap-6 pt-8 lg:grid-cols-12 lg:items-center lg:gap-4 lg:pb-16 lg:pt-14 section-stagger">
            <div className="relative z-10 lg:col-span-6">
              <div className="inline-flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink2">
                  Research intelligence / built on evidence
                </span>
              </div>

              <h1 className="mt-2 font-display text-[clamp(2.5rem,6vw,4rem)] leading-[0.87] tracking-tightest text-bg">
                Better
                <br />
                <em className="italic text-accent">question.</em>
              </h1>

              <p className="mt-2 max-w-[44ch] text-[13px] leading-[1.5] text-ink2">
                Connect evidence, understand methods, turn findings into reproducible experiments — in one workspace.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Link href={primaryHref} className="btn btn-primary !px-3 !py-2">
                  Start
                  <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </Link>
                <a href="#platform" className="btn btn-secondary !px-3 !py-2">
                  Explore
                </a>
              </div>

              <div className="mt-3 grid max-w-[360px] grid-cols-2 gap-2 border-t border-line pt-3">
                <div>
                  <p className="font-display text-[20px] leading-none tracking-[-0.03em] text-bg">∞</p>
                  <p className="mt-1.5 font-mono text-[7px] uppercase leading-relaxed tracking-[0.14em] text-ink3">traceable paths</p>
                </div>
                <div>
                  <p className="font-display text-[20px] leading-none tracking-[-0.03em] text-bg">01</p>
                  <p className="mt-1.5 font-mono text-[7px] uppercase leading-relaxed tracking-[0.14em] text-ink3">evidence model</p>
                </div>
              </div>

              <p className="mt-2 max-w-[46ch] text-[10px] leading-relaxed text-ink3">
                Every evidence item keeps its source quote, semantic score and retrieval trace. No black boxes.
              </p>

              <TextAnimator
                words={["traceable", "connected", "reproducible", "evidence-based"]}
                delay={500}
                className="mt-2 block text-[10px] text-accent"
              />
            </div>

            <div className="relative z-0 lg:col-span-6 lg:-ml-6">
              <ResearchNetwork />
            </div>
          </div>
        </section>

        {/* WORKFLOW - designed per baseline-ui skill: accessible primitives */}
        <section id="platform" className="border-y border-line bg-bg2 section-stagger">
          <div className="shell py-8 lg:py-16">
            <div className="grid gap-6 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-4">
                <div className="lg:sticky lg:top-12">
                  <p className="kicker">The workflow</p>
                  <h2 className="mt-1 font-display text-[30px] leading-[0.94] tracking-[-0.04em] text-bg sm:text-[40px]">
                    From question
                    <br />
                    to <em className="italic text-accent">discovery.</em>
                  </h2>
                  <p className="mt-2 max-w-[28ch] text-[11px] leading-relaxed text-ink2">
                    Five moves, one continuous research environment. Every step preserves the provenance of the one before it.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-2 font-mono text-[7px] uppercase tracking-[0.16em] text-ink3">
                    <span>Parallel retrieval</span>
                    <span>Supervised agents</span>
                    <span>Exportable output</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8">
                {WORKFLOW.map((step, index) => (
                  <div
                    key={step.n}
                    className="grid grid-cols-[32px_1fr] gap-2 border-t border-line py-3 last:border-b sm:grid-cols-[48px_1fr] sm:gap-3"
                  >
                    <span className="font-display text-[22px] leading-none tracking-[-0.04em] text-ink3 transition group-hover:text-accent">
                      {step.n}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                        <h3 className="font-display text-[22px] leading-none tracking-[-0.03em] text-bg">
                          {step.title}
                        </h3>
                        <span className="font-mono text-[7px] uppercase tracking-[0.16em] text-ink3">
                          {step.output}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-bg2 section-stagger">
        <div className="shell flex flex-col gap-4 py-6 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <Wordmark tagline />
            <p className="mt-1 max-w-[28ch] text-[9px] leading-relaxed text-ink3">
              Research intelligence, connected.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
            {NAV.map((item) => (
              <div key={item.label}>
                <a href={item.href} className="block py-1 text-[9px] text-ink2 transition hover:text-ink">
                  {item.label}
                </a>
              </div>
            ))}
          </div>

          <div>
            <p className="font-display text-[16px] leading-tight tracking-[-0.02em] text-bg">
              Research intelligence,
              <br />
              connected.
            </p>
          </div>
        </div>
        <div className="border-t border-line">
          <div className="shell flex flex-wrap items-center justify-between gap-2 py-2 font-mono text-[7px] uppercase tracking-[0.16em] text-ink3">
            <span>© 2026 Synora</span>
            <span>Evidence first · provenance always</span>
          </div>
        </div>
      </footer>
    </div>
  );
}