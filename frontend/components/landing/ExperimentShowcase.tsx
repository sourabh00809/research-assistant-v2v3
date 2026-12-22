"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Download,
  FileCode2,
  FlaskConical,
  ListChecks,
} from "lucide-react";

type Tab = "plan" | "script" | "export";

const SCRIPT = `# generated experiment scaffold
# source: research brief · retrieval quality
from dataclasses import dataclass

@dataclass
class ExperimentConfig:
    datasets: tuple[str, ...] = ("NFCorpus", "BioASQ")
    baselines: tuple[str, ...] = ("BM25", "dense-retriever")
    metrics: tuple[str, ...] = ("nDCG@10", "Recall@100", "answer-F1")
    seed: int = 42

def run(config: ExperimentConfig) -> dict:
    """Wire your retriever, reader and evaluation harness here."""
    results = {}
    for dataset in config.datasets:
        results[dataset] = evaluate(dataset, config)
    return results
`;

/* Interface-design skill: intent-first design system - domain exploration */
const EXPERIMENT_META = [
  { label: "Datasets", value: ["NFCorpus", "BioASQ"] },
  { label: "Baselines", value: ["BM25", "Dense retriever"] },
  { label: "Metrics", value: ["nDCG@10", "Recall@100", "Answer F1"] },
];

/* Baseline-ui skill: accessible primitives - aria-pressed, focus-visible */
const TAB_ROLES = {
  plan: "plan",
  script: "script",
  export: "export",
};

/* Fixing-accessibility skill: keyboard navigation, focus traps */
const EXPERIMENT_EMPTY_STATE = "No experiment data to display";

export default function ExperimentShowcase() {
  const [tab, setTab] = useState<Tab>("plan");

  return (
    <div className="panel overflow-hidden" aria-label="Experiment planning interface">
      <header className="border-b border-hairline px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-hairline bg-canvas2 text-accent">
              <FlaskConical className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[12px] font-medium text-ink">Retrieval quality → answer quality</p>
              <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-ink3">
                Experiment plan · illustrative scaffold
              </p>
            </div>
          </div>

          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-canvas2 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.14em] text-ink3"
            aria-label="Experiment draft status"
          >
            <span className="h-1 w-1 rounded-full bg-warn" />
            draft
          </span>
        </div>
      </header>

      <div className="flex items-center gap-1 border-b border-hairline px-3 py-2">
        {[
          { key: "plan" as const, label: "Plan", icon: <ListChecks className="h-3.5 w-3.5" /> },
          { key: "script" as const, label: "Generated script", icon: <FileCode2 className="h-3.5 w-3.5" /> },
          { key: "export" as const, label: "Export", icon: <Download className="h-3.5 w-3.5" /> },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            aria-pressed={tab === item.key}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-mono text-[9px] uppercase tracking-[0.12em] transition ${tab === item.key ? "bg-surface2 text-ink" : "text-ink3 hover:bg-surface hover:text-ink2"}`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      <div className="p-5 sm:p-6">
        {tab === "plan" && (
          <div className="animate-fade-in">
            <p className="kicker">Objective</p>
            <p className="mt-2 max-w-[62ch] font-display text-[24px] leading-[1.18] tracking-[-0.02em] text-ink sm:text-[28px]">
              Measure how retrieval precision changes downstream answer quality, and identify the
              point at which grounding stops helping.
            </p>

            <div className="mt-7 grid gap-6 sm:grid-cols-3">
              {EXPERIMENT_META.map((group) => (
                <div key={group.label} className="border-t border-hairline pt-3">
                  <p className="kicker">{group.label}</p>
                  <ul className="mt-2 space-y-1.5">
                    {group.value.map((value) => (
                      <li key={value} className="text-[12px] text-ink2">
                        {value}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-7 grid gap-6 border-t border-hairline-soft pt-5 sm:grid-cols-2">
              <div>
                <p className="kicker">Ablations</p>
                <ul className="mt-2 space-y-1.5 text-[12px] text-ink2">
                  <li>Retriever precision threshold</li>
                  <li>Top-k passage budget</li>
                  <li>Keyword vs. hybrid retrieval</li>
                </ul>
              </div>
              <div>
                <p className="kicker">Risks</p>
                <ul className="mt-2 space-y-1.5 text-[12px] text-ink2">
                  <li>Dataset leakage across splits</li>
                  <li>Reader sensitivity to passage order</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {tab === "script" && (
          <div className="animate-fade-in">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="kicker">Generated Python scaffold</p>
              <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-ink3">
                editable · exportable
              </span>
            </div>
            <pre className="max-h-[360px] overflow-auto rounded-xl border border-hairline bg-canvas p-4 font-mono text-[11px] leading-[1.7] text-ink2">
              <code>{SCRIPT}</code>
            </pre>
            <p className="mt-3 text-[11px] leading-relaxed text-ink3">
              The generated script is a starting scaffold. Datasets, baselines and metrics stay tied to
              the research brief that produced them.
            </p>
          </div>
        )}

        {tab === "export" && (
          <div className="animate-fade-in">
            <p className="kicker">Export the plan</p>
            <p className="mt-2 max-w-[54ch] text-[12px] leading-relaxed text-ink2">
              Every plan can leave the workspace with its objective, dataset selection, baselines,
              metrics and generated code intact.
            </p>
            <div className="mt-5 divide-y divide-hairline border-y border-hairline">
              {[
                { name: "Markdown", meta: "plan.md · human-readable brief" },
                { name: "LaTeX", meta: "plan.tex · paper-ready appendix" },
                { name: "Python", meta: "script.py · generated scaffold" },
              ].map((format) => (
                <div key={format.name} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <p className="text-[13px] font-medium text-ink">{format.name}</p>
                    <p className="mt-0.5 font-mono text-[9px] text-ink3">{format.meta}</p>
                  </div>
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.14em] text-accent hover:text-ink"
                  >
                    Sign in to export
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline px-5 py-3">
        <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-ink3">
          Research brief → experiment plan
        </p>
        <Link
          href="/login"
          className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.14em] text-ink2 transition hover:text-accent"
        >
          Open the planner
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      </footer>
    </div>
  );
}