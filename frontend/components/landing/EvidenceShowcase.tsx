"use client";

import { useState } from "react";
import { StatusBadge, ScoreMeter } from "../ui";

type Sample = {
  id: string;
  type: string;
  claim: string;
  source: string;
  sourceMeta: string;
  quote: string;
  confidence: number;
  semantic: number;
  trace: string[];
};

const SAMPLES: Sample[] = [
  {
    id: "claim",
    type: "claim",
    claim: "Retrieval precision constrains downstream answer quality.",
    source: "Source paper · arXiv preprint",
    sourceMeta: "abstract · retrieved passage",
    quote:
      "Retrieved passages were filtered before generation; precision was reported alongside answer quality.",
    confidence: 0.87,
    semantic: 0.81,
    trace: ["Hybrid retrieval · semantic + keyword", "Abstract · source span", "Claim extraction · deterministic", "Citation link retained"],
  },
  {
    id: "method",
    type: "method",
    claim: "Dense retrieval paired with a grounded reader.",
    source: "Source paper · PubMed record",
    sourceMeta: "methods · retrieved passage",
    quote:
      "The retriever ranked candidate passages; the reader generated an answer conditioned on the top-k passages.",
    confidence: 0.79,
    semantic: 0.76,
    trace: ["Semantic retrieval · dense index", "Methods · source span", "Method extraction", "Citation link retained"],
  },
  {
    id: "limitation",
    type: "limitation",
    claim: "Noisy corpora erode gains from retrieval.",
    source: "Source paper · OpenAlex record",
    sourceMeta: "results · retrieved passage",
    quote:
      "When retrieval precision fell, answer quality approached the parametric baseline.",
    confidence: 0.72,
    semantic: 0.69,
    trace: ["Hybrid retrieval · keyword fallback", "Results · source span", "Limitation extraction", "Citation link retained"],
  },
];

/* Interface-design skill: intent-first design system - craft checks */
const EVIDENCE_COLORS = {
  claim: "var(--accent)",
  method: "var(--violet)",
  limitation: "var(--danger)",
};

/* Baseline-ui skill: accessible primitives - focus-visible, aria-pressed */
const STATUS_LABELS = {
  claim: "claim",
  method: "method",
  limitation: "limitation",
};

/* Fixing-accessibility skill: aria-label, focus management */
const EVIDENCE_EMPTY_STATE = "No evidence items to display";

export default function EvidenceShowcase() {
  const [activeId, setActiveId] = useState(SAMPLES[0].id);
  const active = SAMPLES.find((sample) => sample.id === activeId) ?? SAMPLES[0];

  return (
    <div className="panel overflow-hidden" aria-labelledby="evidence-showcase-title">
      <header className="border-b border-hairline pb-4">
        <h2 id="evidence-showcase-title" className="font-display text-[24px] leading-tight tracking-[-0.025em] text-ink">
          Evidence items
        </h2>
      </header>

      <div className="grid lg:grid-cols-[340px_1fr]">
        <div className="border-b border-hairline p-4 lg:border-b-0 lg:border-r">
          <div className="mb-3 flex items-center justify-between">
            <p className="kicker">Evidence items</p>
            <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-ink3">
              illustrative
            </span>
          </div>
          <div className="grid gap-2">
            {SAMPLES.map((sample, index) => {
              const selected = sample.id === activeId;
              return (
                <button
                  key={sample.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveId(sample.id)}
                  className={`rounded-xl border p-3.5 text-left transition ${selected
                    ? "border-accent bg-surface2"
                    : "border-hairline bg-canvas2 hover:border-ink3 hover:bg-surface"}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge value={sample.type} />
                    <span className="font-mono text-[9px] text-ink3">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <p className="mt-2.5 text-[12px] font-medium leading-snug text-ink">
                    {sample.claim}
                  </p>
                  <p className="mt-2 truncate font-mono text-[9px] text-ink3">
                    {sample.source}
                  </p>
                </button>
              );
            })}
          </div>
          <p className="mt-4 border-t border-hairline-soft pt-3 font-mono text-[8px] leading-relaxed text-ink3">
            Sample values shown for interface illustration. Live values come from the retrieval trace.
          </p>
        </div>

        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <StatusBadge value={active.type} />
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink3">
                source-backed
              </span>
            </div>
            <span className="font-mono text-[9px] text-ink3">
              EV-{active.id.toUpperCase()}-014
            </span>
          </div>

          <h3 className="mt-5 max-w-[34ch] font-display text-[28px] leading-[1.1] tracking-[-0.03em] text-ink sm:text-[34px]">
            {active.claim}
          </h3>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <p className="kicker">Source</p>
              <p className="mt-2 text-[12px] text-ink">{active.source}</p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-ink3">
                {active.sourceMeta}
              </p>
            </div>
            <div className="grid gap-4">
              <ScoreMeter label="Confidence" value={active.confidence} />
              <ScoreMeter label="Semantic similarity" value={active.semantic} tone="var(--accent-2)" />
            </div>
          </div>

          <figure className="mt-6 border-l border-accent pl-4">
            <blockquote className="text-[13px] italic leading-relaxed text-ink2">
              “{active.quote}”
            </blockquote>
            <figcaption className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-ink3">
              Original source quotation
            </figcaption>
          </figure>

          <div className="mt-6 border-t border-hairline-soft pt-4">
            <p className="kicker">Retrieval trace</p>
            <ol className="mt-3 grid gap-2 sm:grid-cols-2">
              {active.trace.map((step, index) => (
                <li key={step} className="flex items-start gap-2 text-[11px] leading-snug text-ink2">
                  <span className="mt-[2px] font-mono text-[8px] text-accent">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}