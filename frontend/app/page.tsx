"use client";

import Link from "next/link";
import { useAuth } from "../components/AuthProvider";

// ponytail: single-file landing, no new deps, CSS-only motion

const SOURCES = ["arXiv", "Semantic Scholar", "PubMed", "OpenAlex", "CORE", "CrossRef"];

function Wordmark() {
  return (
    <Link href="/" className="flex items-baseline gap-[0.45rem] leading-none">
      <span className="font-display text-[22px] font-[900] tracking-[-0.03em]">Research</span>
      <span className="font-mono text-[10px] font-medium tracking-[0.18em] uppercase opacity-60">Assistant</span>
      <span className="ml-1 hidden sm:inline-flex items-center justify-center rounded-full border border-[hsl(var(--border))] px-1.5 py-0.5 font-mono text-[9px] tracking-widest">02</span>
    </Link>
  );
}

function Nav({ isSignedIn }: { isSignedIn: boolean }) {
  return (
    <nav className="sticky top-0 z-40 border-b border-[hsl(var(--border))] bg-[hsl(var(--background))]/85 backdrop-blur">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-6 px-6 py-4 lg:px-8">
        <Wordmark />
        <div className="hidden items-center gap-6 md:flex">
          <a href="#how" className="font-mono text-[11px] tracking-[0.14em] uppercase opacity-60 hover:opacity-100">How it works</a>
          <a href="#evidence" className="font-mono text-[11px] tracking-[0.14em] uppercase opacity-60 hover:opacity-100">Evidence</a>
          <a href="#graph" className="font-mono text-[11px] tracking-[0.14em] uppercase opacity-60 hover:opacity-100">Graph & Plans</a>
          <Link href="/projects" className="font-mono text-[11px] tracking-[0.14em] uppercase opacity-60 hover:opacity-100">Projects</Link>
        </div>
        <div className="flex items-center gap-2">
          {isSignedIn ? (
            <Link href="/projects" className="rounded-full bg-[var(--vermillion)] px-5 py-2 text-[12px] font-bold tracking-wide text-white hover:bg-[#c93d22] transition">Open workspace →</Link>
          ) : (
            <>
              <Link href="/login" className="hidden sm:inline-flex rounded-full border border-[hsl(var(--border))] px-4 py-2 font-mono text-[11px] tracking-widest uppercase hover:bg-[hsl(var(--muted))]">Sign in</Link>
              <Link href="/login" className="rounded-full bg-ink px-5 py-2 text-[12px] font-bold tracking-wide text-[hsl(var(--background))] hover:opacity-90 transition dark:bg-white dark:text-black">Start investigating →</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

// Decorative dossier on right side of hero
function Dossier() {
  return (
    <div className="relative">
      {/* stack shadow */}
      <div className="absolute -inset-3 rotate-[-1.2deg] rounded-[18px] border border-[hsl(var(--border))] bg-[var(--paper-2)]" />
      <div className="absolute -inset-3 rotate-[0.9deg] rounded-[18px] border border-[hsl(var(--border))] bg-white dark:bg-[#151818]" />
      <div className="relative rounded-[16px] border border-[hsl(var(--border))] bg-white dark:bg-[#111414] overflow-hidden shadow-[0_20px_60px_-30px_rgba(0,0,0,0.35)]">
        {/* top bar */}
        <div className="flex items-center justify-between border-b border-[hsl(var(--border))] bg-[#FFFBF2] dark:bg-[#1A1E1E] px-4 py-3">
          <span className="font-mono text-[10px] tracking-[0.16em] uppercase">Brief — 2026-09-01 — Q-014</span>
          <span className="rounded-full bg-[#0F6F5C] px-2.5 py-1 font-mono text-[10px] font-bold tracking-widest text-white">GROUNDED</span>
        </div>
        {/* question */}
        <div className="px-5 pt-5">
          <p className="font-mono text-[10px] tracking-[0.14em] uppercase opacity-50">Research question</p>
          <p className="font-display text-[18px] leading-[1.25] tracking-[-0.02em]">Do retrieval-augmented agents reduce hallucinations in biomedical QA?</p>
        </div>
        {/* evidence mini list */}
        <div className="mt-4 grid gap-2 px-3">
          {[
            { t: "claim", c: "RAG reduces hallucination rate by 18–34% vs. parametric-only baselines.", s: "Lewis et al. 2020 — arXiv:2005....", n: "01" },
            { t: "method", c: "FiD + dense retriever; evaluated on BioASQ, 3.2k QA pairs.", s: "Izacard et al. — Semantic Scholar", n: "02" },
            { t: "limitation", c: "Gains shrink when retriever precision < 0.62 (noisy corpus).", s: "Guu et al. — OpenAlex", n: "03" },
          ].map((r) => (
            <div key={r.n} className="flex gap-3 rounded-[12px] border border-[hsl(var(--border))] bg-[hsl(var(--muted))]/40 px-3 py-3">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white dark:bg-[#1e2222] border border-[hsl(var(--border))] font-mono text-[10px] font-bold">{r.n}</span>
              <div className="min-w-0">
                <span className="rounded-full bg-[var(--vermillion)] px-1.5 py-0.5 font-mono text-[8px] font-bold tracking-widest text-white">{r.t.toUpperCase()}</span>
                <p className="mt-1.5 text-[13px] leading-[1.5]">{r.c}</p>
                <p className="mt-1 font-mono text-[10px] opacity-50 truncate">{r.s}</p>
              </div>
            </div>
          ))}
        </div>
        {/* footer meta */}
        <div className="mt-4 flex items-center justify-between border-t border-dashed border-[hsl(var(--border))] bg-[#FFFBF2]/60 dark:bg-[#1A1E1E]/60 px-4 py-3">
          <span className="font-mono text-[10px] tracking-widest uppercase opacity-60">6 papers · 12 evidence items · matrix ready</span>
          <span className="font-mono text-[11px]">↗</span>
        </div>
        {/* vermillion stamp */}
        <div className="pointer-events-none absolute -right-2 -top-2 rotate-[12deg] rounded-full border-[1.5px] border-[var(--vermillion)] bg-white px-3 py-1 font-mono text-[10px] font-bold tracking-[0.2em] text-[var(--vermillion)]">CITED</div>
      </div>

      {/* floating citation line */}
      <div className="absolute -bottom-6 -left-6 hidden lg:flex items-center gap-2 rounded-full border border-[hsl(var(--border))] bg-white dark:bg-[#111414] px-3 py-2 shadow-sm">
        <span className="h-2 w-2 rounded-full bg-[var(--vermillion)]" />
        <span className="font-mono text-[10px] tracking-widest uppercase">Every claim → source quote</span>
      </div>
    </div>
  );
}

export default function Home() {
  const { isLoaded, isSignedIn } = useAuth();

  return (
    <div className="min-h-screen bg-[hsl(var(--background))] text-[hsl(var(--foreground))]">
      <Nav isSignedIn={!!isSignedIn} />

      {/* HERO */}
      <header className="mx-auto max-w-[1280px] px-6 lg:px-8">
        <div className="grid gap-10 pb-10 pt-10 lg:grid-cols-12 lg:gap-8 lg:pt-14">
          {/* left */}
          <div className="lg:col-span-7">
            <div className="reveal inline-flex items-center gap-2 rounded-full border border-[hsl(var(--border))] bg-white dark:bg-[#141818] px-3 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--vermillion)]" />
              <span className="font-mono text-[10px] tracking-[0.16em] uppercase">Citation-grounded · 6 sources · No hallucinations</span>
            </div>

            <h1 className="reveal reveal-delay-1 mt-6 font-display text-[44px] font-[800] leading-[0.9] tracking-[-0.045em] sm:text-[62px] lg:text-[72px]">
              <span className="block">Research that</span>
              <span className="block italic font-[300] tracking-[-0.04em]">shows its work.</span>
            </h1>

            <p className="reveal reveal-delay-2 mt-6 max-w-[56ch] text-[17px] leading-[1.6] opacity-70">
              Ask a question. We search arXiv, PubMed, OpenAlex, Semantic Scholar, CORE and CrossRef, extract
              <em className="font-display italic"> claims, methods and limitations</em>, and return a brief where every sentence cites its paper.
              Then we turn it into an experiment plan.
            </p>

            <div className="reveal reveal-delay-3 mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={isSignedIn ? "/projects" : "/login"}
                className="rounded-full bg-[var(--vermillion)] px-7 py-[14px] text-[14px] font-bold text-white hover:bg-[#c93d22] transition shadow-[0_10px_30px_-15px_rgba(232,75,42,0.6)]"
              >
                {isSignedIn ? "Open workspace" : "Start a new investigation"} — free
              </Link>
              <a href="#how" className="rounded-full border border-[hsl(var(--border))] bg-white dark:bg-[#141818] px-6 py-[13px] font-mono text-[11px] tracking-[0.14em] uppercase hover:bg-[hsl(var(--muted))]">
                See how it works
              </a>
            </div>

            <div className="reveal reveal-delay-3 mt-8 flex flex-wrap gap-6 border-t border-[hsl(var(--border))] pt-6 font-mono text-[11px]">
              <span><strong className="font-bold">6</strong> <span className="opacity-60 tracking-widest uppercase">sources</span></span>
              <span className="opacity-20">/</span>
              <span><strong className="font-bold">One</strong> <span className="opacity-60 tracking-widest uppercase">grounded brief</span></span>
              <span className="opacity-20">/</span>
              <span><strong className="font-bold">Zero</strong> <span className="opacity-60 tracking-widest uppercase">made-up citations</span></span>
            </div>

            {/* subtle footnote */}
            <p className="mt-6 max-w-[60ch] border-l-2 border-[var(--vermillion)] pl-3 font-mono text-[11px] leading-[1.6] opacity-60">
              Built for researchers who need receipts. Every evidence item keeps its source quote, semantic score and retrieval trace. No black boxes.
            </p>
          </div>

          {/* right dossier */}
          <div className="lg:col-span-5 lg:pt-2">
            <Dossier />
            {/* source pills under dossier */}
            <div className="mt-10 flex flex-wrap gap-1.5">
              {SOURCES.map((s) => (
                <span key={s} className="rounded-full border border-[hsl(var(--border))] bg-white dark:bg-[#141818] px-2.5 py-1 font-mono text-[10px] tracking-widest uppercase opacity-70">{s}</span>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* MANIFESTO - editorial */}
      <section className="border-y border-[hsl(var(--border))] bg-[var(--paper-2)] dark:bg-[#141818]">
        <div className="mx-auto max-w-[1280px] px-6 py-12 lg:px-8 lg:py-16">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-[11px] tracking-[0.2em] uppercase opacity-50">01 — The problem</p>
              <h2 className="mt-3 font-display text-[30px] font-bold leading-[1.05] tracking-[-0.03em] lg:text-[36px]">
                Most AI summaries <span className="italic font-[400]">hide</span> where they learned it.
              </h2>
            </div>
            <div className="lg:col-span-7">
              <div className="grid gap-6 sm:grid-cols-3">
                {[
                  { k: "Hallucinations", v: "Fluency without grounding. A confident paragraph, zero pointers to the paper it came from." },
                  { k: "Scattered trials", v: "Tabs across arXiv, Scholar, PubMed. No shared memory, no comparison, no next step." },
                  { k: "No experiment", v: "A summary ends. A research plan begins. Datasets, baselines, metrics still missing." },
                ].map((c) => (
                  <div key={c.k} className="border-t border-[hsl(var(--border))] pt-4">
                    <h3 className="font-mono text-[11px] font-bold tracking-[0.14em] uppercase">{c.k}</h3>
                    <p className="mt-2 text-[13px] leading-[1.6] opacity-70">{c.v}</p>
                  </div>
                ))}
              </div>
              <div className="mt-8 rounded-[14px] border border-[hsl(var(--border))] bg-white dark:bg-[#0E1111] p-5">
                <p className="font-display text-[18px] leading-[1.4] italic">
                  “We wanted the inverse: <span className="not-italic font-bold">claim → citation → source quote → method</span>. If you can’t click to the paper, it didn’t happen.”
                </p>
                <p className="mt-2 font-mono text-[11px] tracking-widest uppercase opacity-50">— Design principle</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="mx-auto max-w-[1280px] px-6 py-14 lg:px-8 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase opacity-50">02 — How it works</p>
            <h2 className="mt-2 font-display text-[34px] font-[700] tracking-[-0.03em] leading-[0.95]">Question to plan, <span className="italic font-[300]">with receipts.</span></h2>
          </div>
          <p className="max-w-[44ch] text-[13px] leading-[1.6] opacity-60">Four moves. Autonomous agents do the searching; you keep approval on every critical step.</p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* steps */}
          <div className="relative grid gap-6 lg:col-span-7">
            {/* vertical line */}
            <div className="pointer-events-none absolute left-[11px] top-2 hidden h-[calc(100%-16px)] w-px bg-[hsl(var(--border))] lg:block" />
            {[
              { n: "01", t: "Ask & configure", d: "Type a question. Pick sources (or use all six), choose provider, toggle Tavily web search. Memory is on by default.", mono: "Q → sources + provider" },
              { n: "02", t: "Search & extract", d: "Agents query in parallel, rank, and extract claims, methods, datasets and limitations — each with semantic score and source quote.", mono: "6 sources → ranked claims" },
              { n: "03", t: "Brief & matrix", d: "A grounded brief with interpretation, key findings, and next directions. Plus a methodology comparison matrix across papers.", mono: "Evidence → brief" },
              { n: "04", t: "Plan & run", d: "Generate an experiment pack: objective, datasets, baselines, metrics — and a runnable script. Export as Markdown/TeX.", mono: "Brief → experiment plan" },
            ].map((s) => (
              <div key={s.n} className="relative flex gap-4 rounded-[14px] border border-[hsl(var(--border))] bg-white dark:bg-[#141818] p-5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--vermillion)] font-mono text-[11px] font-bold text-white">{s.n}</span>
                <div>
                  <h3 className="font-display text-[18px] font-bold tracking-[-0.02em]">{s.t} <span className="font-mono text-[10px] font-normal tracking-widest uppercase opacity-40">— {s.mono}</span></h3>
                  <p className="mt-1.5 text-[13px] leading-[1.6] opacity-70">{s.d}</p>
                </div>
              </div>
            ))}
          </div>

          {/* interactive preview mock - ponytail: pure CSS, no state */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-[16px] border border-[hsl(var(--border))] bg-[var(--paper-2)] dark:bg-[#141818] p-4">
              <div className="rounded-[12px] border border-[hsl(var(--border))] bg-white dark:bg-[#0E1111] overflow-hidden">
                <div className="flex items-center gap-1.5 border-b border-[hsl(var(--border))] px-3 py-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" /><span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" /><span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
                  <span className="ml-2 font-mono text-[10px] tracking-widest uppercase opacity-40">Workspace — Run investigation</span>
                </div>
                <div className="p-4">
                  <div className="rounded-[10px] border border-[hsl(var(--border))] bg-[hsl(var(--muted))]/40 p-3 font-mono text-[11px] leading-[1.5]">
                    <span className="opacity-50">Q:</span> How do contrastive losses affect retrieval in low-data regimes?
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {["arXiv ✓", "PubMed ✓", "OpenAlex", "Tavily web"].map((x) => (
                      <span key={x} className="rounded-full border border-[hsl(var(--border))] px-2 py-1 font-mono text-[10px]">{x}</span>
                    ))}
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-[10px] bg-[#0E1111] px-2 py-3 text-white dark:bg-white dark:text-black"><p className="font-mono text-[10px] tracking-widest uppercase opacity-60">Papers</p><p className="font-display text-[20px] font-bold">18</p></div>
                    <div className="rounded-[10px] border border-[hsl(var(--border))] bg-white dark:bg-[#1A1E1E] px-2 py-3"><p className="font-mono text-[10px] tracking-widest uppercase opacity-60">Evidence</p><p className="font-display text-[20px] font-bold">47</p></div>
                    <div className="rounded-[10px] border border-[hsl(var(--border))] bg-white dark:bg-[#1A1E1E] px-2 py-3"><p className="font-mono text-[10px] tracking-widest uppercase opacity-60">Plans</p><p className="font-display text-[20px] font-bold">2</p></div>
                  </div>
                  <button className="mt-4 w-full rounded-full bg-[var(--vermillion)] py-2.5 text-sm font-bold text-white">Run investigation</button>
                  <p className="mt-2 text-center font-mono text-[10px] opacity-40">Try it in your workspace — no credit card.</p>
                </div>
              </div>
              <p className="mt-3 px-1 font-mono text-[11px] leading-[1.5] opacity-60">Supervised. Agents pause when a decision <em className="font-bold not-italic">requires approval</em>. You approve; they continue.</p>
            </div>
          </div>
        </div>
      </section>

      {/* EVIDENCE */}
      <section id="evidence" className="border-y border-[hsl(var(--border))] bg-white dark:bg-[#0E1111]">
        <div className="mx-auto max-w-[1280px] px-6 py-14 lg:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="font-display text-[30px] font-bold tracking-[-0.03em]">Evidence, not summaries.</h2>
            <span className="font-mono text-[11px] tracking-[0.14em] uppercase opacity-50">Inspector · filter · search · source quote</span>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              { tag: "CLAIM", title: "Dense retrieval beats sparse by +11.2 nDCG on NFCorpus.", meta: "arXiv:2107.03928 · confidence 0.87 · semantic 0.81", quote: "“Dense passage retrieval consistently outperforms BM25 when index size exceeds 8M…”" },
              { tag: "METHOD", title: "Compared FiD vs. RAG-Sequence on BioASQ 8b, 3 seeds.", meta: "Izacard et al. · method · retrieval trace", quote: "“We use Fusion-in-Decoder with 100 retrieved passages…”" },
              { tag: "LIMITATION", title: "Noisy retrieval collapses gains below P@10 = 0.62.", meta: "Guu et al. · ablation · Table 3", quote: "“When retriever precision drops, answer F1 regresses to baseline…”" },
            ].map((c) => (
              <article key={c.title} className="rounded-[14px] border border-[hsl(var(--border))] bg-[var(--paper)] dark:bg-[#141818] p-4">
                <span className="inline-flex rounded-full bg-[var(--vermillion)] px-2 py-1 font-mono text-[9px] font-bold tracking-widest text-white">{c.tag}</span>
                <p className="mt-3 font-display text-[15px] font-semibold leading-[1.35]">{c.title}</p>
                <p className="mt-2 font-mono text-[10px] leading-[1.5] opacity-50">{c.meta}</p>
                <div className="mt-3 rounded-[10px] border border-dashed border-[hsl(var(--border))] bg-[hsl(var(--muted))]/40 p-3">
                  <p className="font-mono text-[11px] italic leading-[1.5] opacity-70">{c.quote}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-[12px] border border-[hsl(var(--border))] bg-[var(--paper-2)] dark:bg-[#141818] p-4">
            <span className="font-mono text-[11px] tracking-widest uppercase opacity-60">Also inside:</span>
            <span className="rounded-full bg-white dark:bg-[#1A1E1E] border border-[hsl(var(--border))] px-3 py-1 font-mono text-[11px]">Methodology matrix</span>
            <span className="rounded-full bg-white dark:bg-[#1A1E1E] border border-[hsl(var(--border))] px-3 py-1 font-mono text-[11px]">Memory & graph</span>
            <span className="rounded-full bg-white dark:bg-[#1A1E1E] border border-[hsl(var(--border))] px-3 py-1 font-mono text-[11px]">Source library (PDF)</span>
            <span className="ml-auto font-mono text-[11px] opacity-50">Retrieve → extract → compare → cite.</span>
          </div>
        </div>
      </section>

      {/* GRAPH & PLANS */}
      <section id="graph" className="mx-auto max-w-[1280px] px-6 py-14 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase opacity-50">03 — Research graph</p>
            <h2 className="mt-2 font-display text-[28px] font-bold tracking-[-0.03em]">Your work, connected.</h2>
            <p className="mt-3 max-w-[52ch] text-[13px] leading-[1.6] opacity-60">Questions link to briefs, briefs to evidence, evidence to papers, papers to plans. No more lost threads.</p>

            {/* SVG graph */}
            <div className="mt-6 rounded-[16px] border border-[hsl(var(--border))] bg-white dark:bg-[#141818] p-4">
              <svg viewBox="0 0 520 220" className="h-auto w-full" role="img" aria-label="Research graph">
                <line x1="80" y1="110" x2="170" y2="70" stroke="hsl(var(--border))" strokeWidth="1" />
                <line x1="80" y1="110" x2="170" y2="110" stroke="hsl(var(--border))" strokeWidth="1" />
                <line x1="80" y1="110" x2="170" y2="150" stroke="hsl(var(--border))" strokeWidth="1" />
                <line x1="250" y1="70" x2="340" y2="55" stroke="hsl(var(--border))" strokeWidth="1" strokeDasharray="6 6" />
                <line x1="250" y1="110" x2="340" y2="110" stroke="hsl(var(--border))" strokeWidth="1" />
                <line x1="250" y1="150" x2="340" y2="165" stroke="hsl(var(--border))" strokeWidth="1" strokeDasharray="6 6" />
                {/* nodes */}
                <g>
                  <rect x="10" y="85" width="100" height="50" rx="12" fill="var(--paper-2)" stroke="hsl(var(--border))" />
                  <text x="60" y="115" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="currentColor">QUESTION</text>
                </g>
                {[
                  { x: 170, y: 50, l: "BRIEF 1" },
                  { x: 170, y: 90, l: "BRIEF 2" },
                  { x: 170, y: 130, l: "BRIEF 3" },
                ].map((n) => (
                  <g key={n.l}>
                    <rect x={n.x} y={n.y} width="80" height="36" rx="10" fill="white" stroke="hsl(var(--border))" className="dark:fill-[#1A1E1E]" />
                    <text x={n.x + 40} y={n.y + 22} textAnchor="middle" fontSize="9" fontFamily="monospace" fill="currentColor">{n.l}</text>
                  </g>
                ))}
                <g>
                  <rect x="340" y="35" width="90" height="36" rx="10" fill="#0F6F5C" />
                  <text x="385" y="57" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="white">EVIDENCE</text>
                </g>
                <g>
                  <rect x="340" y="90" width="90" height="36" rx="10" fill="var(--vermillion)" />
                  <text x="385" y="112" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="white">PLAN</text>
                </g>
                <g>
                  <rect x="340" y="145" width="90" height="36" rx="10" fill="white" stroke="hsl(var(--border))" className="dark:fill-[#1A1E1E]" />
                  <text x="385" y="167" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="currentColor">MEMORY</text>
                </g>
              </svg>
              <div className="mt-3 flex gap-2 font-mono text-[10px] tracking-widest uppercase opacity-50">
                <span>Live in /graph</span><span>·</span><span>Interactive with @xyflow</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase opacity-50">04 — Experiment planner</p>
            <h2 className="mt-2 font-display text-[28px] font-bold tracking-[-0.03em]">From reading to doing.</h2>
            <p className="mt-3 max-w-[52ch] text-[13px] leading-[1.6] opacity-60">Each brief suggests a plan: objective, datasets, baselines, metrics — plus a generated script you can export.</p>

            <div className="mt-6 rounded-[16px] border border-[hsl(var(--border))] bg-[var(--paper-2)] dark:bg-[#141818] p-4">
              <div className="rounded-[12px] border border-[hsl(var(--border))] bg-white dark:bg-[#0E1111] p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-[16px] font-bold">Contrastive Retriever — Low-data</h3>
                  <span className="rounded-full bg-[#0F6F5C] px-2 py-1 font-mono text-[10px] font-bold tracking-widest text-white">DRAFT</span>
                </div>
                <p className="mt-2 text-[13px] leading-[1.5] opacity-70">Train dense retriever with SimCSE-style loss on 5k biomedical pairs; evaluate on NFCorpus & BioASQ.</p>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {[
                    { k: "Datasets", v: "NFCorpus, BioASQ" },
                    { k: "Baselines", v: "BM25, DPR" },
                    { k: "Metrics", v: "nDCG, Recall@100" },
                  ].map((x) => (
                    <div key={x.k} className="rounded-[10px] border border-[hsl(var(--border))] bg-[hsl(var(--muted))]/40 p-2">
                      <p className="font-mono text-[9px] tracking-widest uppercase opacity-50">{x.k}</p>
                      <p className="mt-1 font-mono text-[11px] leading-[1.3]">{x.v}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex gap-2">
                  <span className="rounded-full border border-[hsl(var(--border))] px-3 py-1.5 font-mono text-[11px]">Generate script</span>
                  <span className="rounded-full bg-[var(--vermillion)] px-3 py-1.5 font-mono text-[11px] font-bold text-white">Export Markdown</span>
                </div>
              </div>
              <p className="mt-3 font-mono text-[11px] opacity-50">Located in /experiments — reproducible, versioned, ready to run in the sandbox.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER CTA */}
      <section className="border-t border-[hsl(var(--border))] bg-[#0E1111] text-[#FFFBF2] dark:border-[#2A2E2E]">
        <div className="mx-auto max-w-[1280px] px-6 py-12 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="font-mono text-[11px] tracking-[0.2em] uppercase opacity-50">Start here</p>
              <h2 className="mt-3 font-display text-[42px] font-[800] leading-[0.9] tracking-[-0.04em] lg:text-[56px]">
                A brief you <span className="italic font-[300]">can defend</span> <br /> in a lab meeting.
              </h2>
              <p className="mt-4 max-w-[58ch] text-[15px] leading-[1.6] opacity-70">Free to start. Bring your question. Leave with evidence, a matrix, and a plan — all citable, all exportable to Markdown & TeX.</p>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <Link href={isLoaded && isSignedIn ? "/projects" : "/login"} className="inline-flex rounded-full bg-[var(--vermillion)] px-8 py-4 text-[15px] font-bold text-white hover:bg-[#c93d22]">
                {isLoaded && isSignedIn ? "Go to workspace →" : "Create your first project →"}
              </Link>
              <p className="mt-3 font-mono text-[11px] opacity-50">No spam. Your research stays yours.</p>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-white/10 pt-6 font-mono text-[11px] tracking-widest uppercase opacity-50">
            <span>© 2026 Research Assistant · Citation-grounded</span>
            <span className="flex gap-4"><Link href="/login" className="hover:opacity-100">Login</Link><Link href="/projects" className="hover:opacity-100">Projects</Link><a href="#how" className="hover:opacity-100">How it works</a></span>
          </div>
        </div>
      </section>

      <style>{`@media (prefers-reduced-motion: reduce) {.reveal{animation:none}}`}</style>
    </div>
  );
}
