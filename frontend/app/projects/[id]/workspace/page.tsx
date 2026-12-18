"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import useSWR from "swr";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  FlaskConical,
  Network,
  Play,
  Quote,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import type { Brief, EvidenceItem, Project } from "../../../../lib/api";
import { useAuthGuard } from "../../../../components/useAuthGuard";
import { api, postApi } from "../../../../lib/api";
import {
  Panel,
  EmptyState,
  LoadingSpinner,
  PageHeader,
  StatusBadge,
  ScoreMeter,
  ErrorBanner,
} from "../../../../components/ui";
import SidebarLayout from "../../../../components/SidebarLayout";

const SOURCES = [
  { key: "arxiv", label: "arXiv" },
  { key: "semantic_scholar", label: "Semantic Scholar" },
  { key: "pubmed", label: "PubMed" },
  { key: "openalex", label: "OpenAlex" },
  { key: "core", label: "CORE" },
  { key: "crossref", label: "CrossRef" },
];

const PROVIDERS = [
  { key: "", label: "Auto provider" },
  { key: "openai", label: "OpenAI" },
  { key: "groq", label: "Groq" },
  { key: "huggingface", label: "HuggingFace" },
  { key: "ollama", label: "Ollama" },
];

type BriefResult = {
  error?: string;
  brief?: Brief;
};

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "findings", label: "Key findings" },
  { id: "claims", label: "Claims" },
  { id: "methods", label: "Methodologies" },
  { id: "limitations", label: "Limitations" },
  { id: "evidence", label: "Evidence" },
  { id: "matrix", label: "Comparison matrix" },
  { id: "directions", label: "Directions" },
];

function confidenceLabel(item: EvidenceItem) {
  if (typeof item.confidence_score === "number") return item.confidence_score.toFixed(2);
  return item.confidence ?? "—";
}

function EvidenceRow({
  item,
  projectId,
  compact = false,
}: {
  item: EvidenceItem;
  projectId: string;
  compact?: boolean;
}) {
  return (
    <article className="border-t border-hairline-soft py-4 first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <StatusBadge value={item.extraction_type} />
        <div className="flex items-center gap-3 font-mono text-[8px] uppercase tracking-[0.1em] text-ink3">
          <span>confidence {confidenceLabel(item)}</span>
          {item.semantic_score != null && <span>semantic {item.semantic_score.toFixed(2)}</span>}
        </div>
      </div>
      <p className={`mt-2.5 leading-relaxed text-ink ${compact ? "text-[12px]" : "text-[13px]"}`}>
        {item.claim}
      </p>
      {item.source_quote && (
        <figure className="mt-3 border-l border-accent pl-3">
          <blockquote className="text-[11px] italic leading-relaxed text-ink2">
            “{item.source_quote}”
          </blockquote>
        </figure>
      )}
      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[8px] uppercase tracking-[0.1em] text-ink3">
        <span className="max-w-[320px] truncate" title={item.source_id}>
          {item.source_id}
        </span>
        {item.retrieval_method && <span>{item.retrieval_method}</span>}
        <Link
          href={`/projects/${projectId}/evidence`}
          className="ml-auto inline-flex items-center gap-1 text-ink3 transition hover:text-accent"
        >
          Inspect
          <ArrowUpRight className="h-2.5 w-2.5" />
        </Link>
      </div>
    </article>
  );
}

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (_value: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex items-center gap-2.5 text-left"
    >
      <span
        className={`relative h-[18px] w-[32px] shrink-0 rounded-full border transition ${
          checked ? "border-accent bg-accent" : "border-hairline bg-canvas2"
        }`}
      >
        <span
          className={`absolute top-[2px] h-[12px] w-[12px] rounded-full transition-all ${
            checked ? "left-[16px] bg-canvas" : "left-[2px] bg-ink3"
          }`}
        />
      </span>
      <span>
        <span className="block text-[11px] font-medium text-ink2">{label}</span>
        {description && <span className="block font-mono text-[8px] uppercase tracking-[0.1em] text-ink3">{description}</span>}
      </span>
    </button>
  );
}

export default function WorkspacePage() {
  const params = useParams();
  const { isLoaded, isSignedIn } = useAuthGuard();
  const projectId = params.id as string;
  const { data: projects, mutate, isLoading } = useSWR<Project[]>(
    isSignedIn ? "/api/v1/projects" : null,
    api
  );

  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<BriefResult | null>(null);
  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  const [provider, setProvider] = useState("");
  const [webSearch, setWebSearch] = useState(false);
  const [useMemory, setUseMemory] = useState(true);
  const [selectedBriefId, setSelectedBriefId] = useState("");

  const project = projects?.find((p) => p.id === projectId);
  const brief =
    result?.brief ??
    project?.briefs?.find((item) => item.id === selectedBriefId) ??
    project?.briefs?.[0];

  const evidence = useMemo(() => brief?.evidence_items ?? [], [brief]);
  const claims = useMemo(() => evidence.filter((item) => item.extraction_type === "claim"), [evidence]);
  const methods = useMemo(() => evidence.filter((item) => item.extraction_type === "method"), [evidence]);
  const limitations = useMemo(
    () => evidence.filter((item) => item.extraction_type === "limitation"),
    [evidence]
  );
  const matrix = brief?.paper_matrix ?? [];

  function toggleSource(key: string) {
    setSelectedSources((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  }

  async function runQuestion() {
    if (!question.trim()) return;
    setBusy(true);
    setResult(null);
    try {
      const body: Record<string, unknown> = {
        question: question.trim(),
        max_papers: 6,
        use_memory: useMemory,
      };
      if (selectedSources.length > 0) body.sources = selectedSources;
      if (provider) body.provider = provider;
      if (webSearch) body.web_search = true;
      const res = await postApi<BriefResult>(`/api/projects/${projectId}/questions/run`, body);
      setResult(res);
      await mutate();
    } catch (err) {
      setResult({ error: err instanceof Error ? err.message : "Run failed" });
    }
    setBusy(false);
  }

  if (!isLoaded) return <LoadingSpinner text="Loading..." />;
  if (!isSignedIn) return null;

  const activeSources = selectedSources.length
    ? SOURCES.filter((source) => selectedSources.includes(source.key)).map((source) => source.label)
    : SOURCES.map((source) => source.label);

  return (
    <SidebarLayout>
      <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <PageHeader
          eyebrow={`Projects / ${project?.name ?? "Workspace"}`}
          title={project?.name ?? "Research workspace"}
          description={
            project?.description ??
            "A citation-grounded investigation workspace. Ask a question, inspect the evidence, and turn findings into an experiment."
          }
          actions={
            <>
              <Link href={`/projects/${projectId}/evidence`} className="btn btn-secondary">
                <BookOpen className="h-3.5 w-3.5" />
                Evidence
              </Link>
              <Link href={`/projects/${projectId}/graph`} className="btn btn-secondary">
                <Network className="h-3.5 w-3.5" />
                Graph
              </Link>
              <Link href={`/projects/${projectId}/experiments`} className="btn btn-primary">
                <FlaskConical className="h-3.5 w-3.5" />
                Plan experiment
              </Link>
            </>
          }
        >
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[8px] uppercase tracking-[0.14em] text-ink3">
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-ok" />
              {brief ? "Brief available" : "Awaiting investigation"}
            </span>
            <span>{project?.briefs?.length ?? 0} briefs</span>
            <span>{evidence.length} evidence items</span>
            <span>{matrix.length} papers compared</span>
            <span>{project?.experiment_plans?.length ?? 0} plans</span>
          </div>
        </PageHeader>

        {result?.error && (
          <div className="mt-6">
            <ErrorBanner message={result.error} />
          </div>
        )}

        {/* COMPOSER */}
        <section id="composer" className="panel relative mt-7 scroll-mt-24 overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent" />
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline-soft px-5 py-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-md border border-hairline bg-canvas2 text-accent">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <div>
                <p className="text-[12px] font-medium text-ink">New investigation</p>
                <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-ink3">
                  Question → sources → evidence → brief
                </p>
              </div>
            </div>
            <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-ink3">
              {activeSources.length === SOURCES.length ? "All six sources" : `${activeSources.length} sources`}
            </span>
          </div>

          <div className="p-5">
            <label className="grid gap-2">
              <span className="kicker">Research question</span>
              <textarea
                rows={3}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="What do you want to understand? e.g. How does retrieval precision affect downstream scientific reasoning?"
                className="input min-h-[104px] resize-y !bg-canvas !text-[15px] leading-relaxed"
              />
            </label>

            <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_auto] xl:items-end">
              <div className="grid gap-4">
                <div>
                  <p className="kicker mb-2">Paper sources</p>
                  <div className="flex flex-wrap gap-1.5">
                    {SOURCES.map((source) => {
                      const selected = selectedSources.includes(source.key);
                      return (
                        <button
                          key={source.key}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => toggleSource(source.key)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] transition ${
                            selected
                              ? "border-accent bg-surface2 text-accent"
                              : "border-hairline bg-canvas2 text-ink2 hover:border-ink3 hover:text-ink"
                          }`}
                        >
                          <span
                            className={`h-1 w-1 rounded-full ${
                              selected ? "bg-accent" : "bg-ink3"
                            }`}
                          />
                          {source.label}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.1em] text-ink3">
                    Leave empty to search all six sources.
                  </p>
                </div>

                <div className="flex flex-wrap items-end gap-x-7 gap-y-4">
                  <label className="grid gap-1.5">
                    <span className="kicker">AI provider</span>
                    <select
                      value={provider}
                      onChange={(e) => setProvider(e.target.value)}
                      className="input !w-auto min-w-[160px]"
                    >
                      {PROVIDERS.map((item) => (
                        <option key={item.key} value={item.key}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <Toggle
                    checked={webSearch}
                    onChange={setWebSearch}
                    label="Web search"
                    description="Tavily"
                  />
                  <Toggle
                    checked={useMemory}
                    onChange={setUseMemory}
                    label="Research memory"
                    description="Use saved context"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={runQuestion}
                disabled={busy || !question.trim()}
                className="btn btn-primary !px-5 !py-3.5 xl:mb-1"
              >
                {busy ? "Investigating..." : "Run investigation"}
                {busy ? <SlidersHorizontal className="h-4 w-4 animate-pulse" /> : <Play className="h-3.5 w-3.5" />}
              </button>
            </div>

            {busy && (
              <div className="mt-4 flex items-center gap-3 border-t border-hairline-soft pt-4 font-mono text-[9px] uppercase tracking-[0.14em] text-ink3">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
                Searching sources · extracting evidence · grounding claims
              </div>
            )}
          </div>
        </section>

        {/* RESULTS */}
        <div id="results" className="mt-8 scroll-mt-24">
          {brief ? (
            <>
              <nav
                className="sticky top-0 z-20 -mx-4 overflow-x-auto border-y border-hairline bg-canvas px-4 py-2 sm:mx-0 sm:rounded-lg sm:border sm:px-2"
                aria-label="Investigation sections"
              >
                <div className="flex min-w-max items-center gap-0.5">
                  {SECTIONS.map((section) => (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      className="whitespace-nowrap rounded-md px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.12em] text-ink3 transition hover:bg-surface hover:text-ink"
                    >
                      {section.label}
                    </a>
                  ))}
                </div>
              </nav>

              <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
                <div className="grid min-w-0 grid-cols-1 gap-6">
                  {/* OVERVIEW */}
                  <section id="overview" className="panel scroll-mt-24 p-5 sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <StatusBadge value="brief" />
                        <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-ink3">
                          {brief.created_at ? new Date(brief.created_at).toLocaleString() : "latest brief"}
                        </span>
                      </div>
                      <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-ink3">
                        {brief.provider_used ?? "deterministic"}
                      </span>
                    </div>

                    <h2 className="mt-4 max-w-[26ch] font-display text-[34px] leading-[1.02] tracking-[-0.035em] text-ink sm:text-[42px]">
                      {brief.title}
                    </h2>

                    {brief.question_interpretation && (
                      <p className="mt-4 max-w-[72ch] text-[13px] leading-relaxed text-ink2">
                        {brief.question_interpretation}
                      </p>
                    )}

                    <div className="mt-7 grid gap-5 border-t border-hairline-soft pt-5 sm:grid-cols-4">
                      <div>
                        <p className="kicker">Evidence</p>
                        <p className="mt-1.5 font-display text-[28px] leading-none text-ink">{evidence.length}</p>
                      </div>
                      <div>
                        <p className="kicker">Claims</p>
                        <p className="mt-1.5 font-display text-[28px] leading-none text-ink">{claims.length}</p>
                      </div>
                      <div>
                        <p className="kicker">Papers</p>
                        <p className="mt-1.5 font-display text-[28px] leading-none text-ink">{matrix.length}</p>
                      </div>
                      <div>
                        <p className="kicker">Limitations</p>
                        <p className="mt-1.5 font-display text-[28px] leading-none text-ink">{limitations.length}</p>
                      </div>
                    </div>

                    {brief.quality_report && (
                      <div className="mt-6 grid gap-4 border-t border-hairline-soft pt-5 sm:grid-cols-2">
                        <ScoreMeter
                          label="Citation coverage"
                          value={brief.quality_report.citation_coverage}
                        />
                        <ScoreMeter
                          label="Embedding coverage"
                          value={brief.quality_report.embedding_coverage}
                          tone="var(--accent-2)"
                        />
                      </div>
                    )}

                    <div className="mt-6 flex flex-wrap gap-2">
                      <Link href={`/projects/${projectId}/evidence`} className="btn btn-secondary">
                        Open evidence inspector
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                      <Link href={`/projects/${projectId}/graph`} className="btn btn-secondary">
                        View research graph
                        <Network className="h-3 w-3" />
                      </Link>
                    </div>
                  </section>

                  {/* FINDINGS */}
                  <section id="findings" className="scroll-mt-24">
                    <Panel title="Key findings" meta={`${brief.key_findings?.length ?? 0} findings`}>
                      {brief.key_findings?.length ? (
                        <ol className="grid gap-0">
                          {brief.key_findings.map((finding, index) => (
                            <li
                              key={`${finding}-${index}`}
                              className="grid gap-3 border-t border-hairline-soft py-4 first:border-t-0 first:pt-0 sm:grid-cols-[34px_1fr]"
                            >
                              <span className="font-mono text-[10px] tracking-[0.12em] text-accent">
                                {String(index + 1).padStart(2, "0")}
                              </span>
                              <p className="text-[13px] leading-relaxed text-ink2">{finding}</p>
                            </li>
                          ))}
                        </ol>
                      ) : (
                        <EmptyState text="No key findings were returned for this brief." />
                      )}
                    </Panel>
                  </section>

                  {/* CLAIMS */}
                  <section id="claims" className="scroll-mt-24">
                    <Panel
                      title="Claims"
                      meta={`${claims.length} source-backed`}
                      actions={
                        <Link
                          href={`/projects/${projectId}/evidence`}
                          className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink3 hover:text-accent"
                        >
                          All evidence
                        </Link>
                      }
                    >
                      {claims.length ? (
                        <div>
                          {claims.slice(0, 8).map((item) => (
                            <EvidenceRow key={item.id} item={item} projectId={projectId} />
                          ))}
                        </div>
                      ) : (
                        <EmptyState text="No claims were extracted from this brief." />
                      )}
                    </Panel>
                  </section>

                  {/* METHODS */}
                  <section id="methods" className="scroll-mt-24">
                    <Panel title="Methodologies" meta={`${methods.length} methods`}>
                      <div className="grid gap-6 lg:grid-cols-2">
                        <div>
                          {methods.length ? (
                            methods.slice(0, 6).map((item) => (
                              <EvidenceRow key={item.id} item={item} projectId={projectId} compact />
                            ))
                          ) : (
                            <EmptyState text="No method evidence was extracted." />
                          )}
                        </div>
                        <div className="border-t border-hairline-soft pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                          <p className="kicker">Methodology assessment</p>
                          {brief.methodology_assessment?.length ? (
                            <ul className="mt-3 space-y-2.5">
                              {brief.methodology_assessment.map((item, index) => (
                                <li key={`${item}-${index}`} className="flex gap-2.5 text-[12px] leading-relaxed text-ink2">
                                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent2" />
                                  {item}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="mt-3 text-[12px] leading-relaxed text-ink3">
                              No methodology assessment was returned.
                            </p>
                          )}

                          {brief.baseline_recommendations?.length ? (
                            <div className="mt-5 border-t border-hairline-soft pt-4">
                              <p className="kicker">Baseline recommendations</p>
                              <ul className="mt-2.5 space-y-1.5 text-[12px] leading-relaxed text-ink2">
                                {brief.baseline_recommendations.map((item, index) => (
                                  <li key={`${item}-${index}`}>{item}</li>
                                ))}
                              </ul>
                            </div>
                          ) : null}
                        </div>
                      </div>
                    </Panel>
                  </section>

                  {/* LIMITATIONS */}
                  <section id="limitations" className="scroll-mt-24">
                    <Panel title="Limitations & open problems" meta={`${limitations.length} limitations`}>
                      <div className="grid gap-6 lg:grid-cols-2">
                        <div>
                          {limitations.length ? (
                            limitations.slice(0, 6).map((item) => (
                              <EvidenceRow key={item.id} item={item} projectId={projectId} compact />
                            ))
                          ) : (
                            <EmptyState text="No limitations were extracted." />
                          )}
                        </div>
                        <div className="border-t border-hairline-soft pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                          {brief.weak_evidence_flags?.length ? (
                            <div>
                              <p className="kicker">Weak evidence flags</p>
                              <ul className="mt-3 space-y-2 text-[12px] leading-relaxed text-ink2">
                                {brief.weak_evidence_flags.map((flag, index) => (
                                  <li key={`${flag}-${index}`} className="border-l border-warn pl-3">{flag}</li>
                                ))}
                              </ul>
                            </div>
                          ) : null}
                          {brief.open_problems?.length ? (
                            <div className={brief.weak_evidence_flags?.length ? "mt-5 border-t border-hairline-soft pt-4" : ""}>
                              <p className="kicker">Open problems</p>
                              <ul className="mt-3 space-y-2 text-[12px] leading-relaxed text-ink2">
                                {brief.open_problems.map((problem, index) => (
                                  <li key={`${problem}-${index}`} className="border-l border-danger pl-3">{problem}</li>
                                ))}
                              </ul>
                            </div>
                          ) : null}
                          {!brief.weak_evidence_flags?.length && !brief.open_problems?.length && (
                            <p className="text-[12px] leading-relaxed text-ink3">
                              No additional limitations were flagged for this brief.
                            </p>
                          )}
                        </div>
                      </div>
                    </Panel>
                  </section>

                  {/* EVIDENCE */}
                  <section id="evidence" className="scroll-mt-24">
                    <Panel
                      title="Evidence"
                      meta={`${evidence.length} items`}
                      actions={
                        <Link
                          href={`/projects/${projectId}/evidence`}
                          className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink3 hover:text-accent"
                        >
                          Open inspector
                        </Link>
                      }
                    >
                      {evidence.length ? (
                        <div className="grid gap-3 md:grid-cols-2">
                          {evidence.slice(0, 6).map((item) => (
                            <article key={item.id} className="rounded-lg border border-hairline bg-canvas2 p-3.5">
                              <div className="flex items-center justify-between gap-2">
                                <StatusBadge value={item.extraction_type} />
                                <span className="font-mono text-[8px] text-ink3">{confidenceLabel(item)}</span>
                              </div>
                              <p className="mt-2 line-clamp-3 text-[12px] leading-relaxed text-ink2">{item.claim}</p>
                              <p className="mt-2 truncate font-mono text-[8px] text-ink3" title={item.source_id}>
                                {item.source_id}
                              </p>
                            </article>
                          ))}
                        </div>
                      ) : (
                        <EmptyState text="No evidence is attached to this brief." />
                      )}
                    </Panel>
                  </section>

                  {/* MATRIX */}
                  <section id="matrix" className="scroll-mt-24">
                    <Panel title="Methodology comparison" meta={`${matrix.length} papers`}>
                      {matrix.length ? (
                        <div className="-mx-5 overflow-x-auto">
                          <table className="w-full min-w-[920px] border-collapse text-left">
                            <thead>
                              <tr className="border-y border-hairline bg-canvas2">
                                {["Source", "Score", "Method", "Dataset", "Metrics", "Baselines", "Validation", "Limitations"].map((header) => (
                                  <th
                                    key={header}
                                    className="px-3 py-2.5 font-mono text-[8px] font-medium uppercase tracking-[0.12em] text-ink3"
                                  >
                                    {header}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {matrix.map((row) => (
                                <tr key={row.source_id} className="border-b border-hairline-soft align-top">
                                  <td className="max-w-[180px] px-3 py-3 font-mono text-[9px] text-ink2">
                                    {row.source_id}
                                  </td>
                                  <td className="px-3 py-3">
                                    <div className="flex items-center gap-2">
                                      <span className="font-mono text-[10px] text-ink">{row.quality_score ?? "—"}</span>
                                      <span className="h-1 w-10 overflow-hidden rounded-full bg-hairline">
                                        <span
                                          className="block h-full rounded-full bg-accent"
                                          style={{ width: `${Math.max(0, Math.min(100, row.quality_score ?? 0))}%` }}
                                        />
                                      </span>
                                    </div>
                                  </td>
                                  {[row.method, row.dataset, row.metrics, row.baselines, row.validation, row.limitations].map(
                                    (value, index) => (
                                      <td key={index} className="max-w-[210px] px-3 py-3 text-[11px] leading-relaxed text-ink2">
                                        {value || "—"}
                                      </td>
                                    )
                                  )}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <EmptyState text="No paper matrix was returned for this brief." />
                      )}
                    </Panel>
                  </section>

                  {/* DIRECTIONS */}
                  <section id="directions" className="scroll-mt-24">
                    <Panel title="Research directions" meta="next moves">
                      <div className="grid gap-6 lg:grid-cols-2">
                        <div>
                          <p className="kicker">Suggested next directions</p>
                          {brief.suggested_next_directions?.length ? (
                            <ol className="mt-3 space-y-3">
                              {brief.suggested_next_directions.map((direction, index) => (
                                <li key={`${direction}-${index}`} className="flex gap-2.5 text-[12px] leading-relaxed text-ink2">
                                  <span className="font-mono text-[9px] text-accent">{String(index + 1).padStart(2, "0")}</span>
                                  {direction}
                                </li>
                              ))}
                            </ol>
                          ) : (
                            <p className="mt-3 text-[12px] text-ink3">No directions were returned.</p>
                          )}
                        </div>
                        <div className="border-t border-hairline-soft pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                          {brief.statistical_validation?.length ? (
                            <div>
                              <p className="kicker">Statistical validation</p>
                              <ul className="mt-3 space-y-2 text-[12px] leading-relaxed text-ink2">
                                {brief.statistical_validation.map((item, index) => (
                                  <li key={`${item}-${index}`} className="border-l border-ok pl-3">{item}</li>
                                ))}
                              </ul>
                            </div>
                          ) : null}
                          {brief.bibliography?.length ? (
                            <div className={brief.statistical_validation?.length ? "mt-5 border-t border-hairline-soft pt-4" : ""}>
                              <p className="kicker">Bibliography</p>
                              <ul className="mt-3 space-y-1.5">
                                {brief.bibliography.map((item, index) => (
                                  <li key={`${item}-${index}`} className="text-[10px] leading-relaxed text-ink3">
                                    {item}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : null}
                        </div>
                      </div>

                      <div className="mt-6 flex flex-wrap gap-2 border-t border-hairline-soft pt-4">
                        <Link href={`/projects/${projectId}/experiments`} className="btn btn-primary">
                          <FlaskConical className="h-3.5 w-3.5" />
                          Create experiment plan
                        </Link>
                        <Link href={`/projects/${projectId}/graph`} className="btn btn-secondary">
                          <Network className="h-3.5 w-3.5" />
                          Explore graph
                        </Link>
                      </div>
                    </Panel>
                  </section>
                </div>

                {/* SIDEBAR */}
                <aside className="grid gap-6 self-start lg:sticky lg:top-6">
                  <Panel title="Project" meta={project?.id ? "active" : "loading"}>
                    {project ? (
                      <dl className="grid gap-3 text-[12px]">
                        {[
                          ["Briefs", project.briefs?.length ?? 0],
                          ["Evidence", evidence.length],
                          ["Plans", project.experiment_plans?.length ?? 0],
                          ["Memory", project.memory?.length ?? 0],
                          ["Questions", project.questions?.length ?? 0],
                        ].map(([label, value]) => (
                          <div key={String(label)} className="flex items-center justify-between border-t border-hairline-soft pt-2.5 first:border-t-0 first:pt-0">
                            <dt className="text-ink3">{label}</dt>
                            <dd className="font-mono text-[10px] text-ink2">{value}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : (
                      <LoadingSpinner text="Loading project..." />
                    )}
                  </Panel>

                  <Panel title="Brief history" meta={`${project?.briefs?.length ?? 0} total`}>
                    {project?.briefs?.length ? (
                      <div className="grid gap-1">
                        {project.briefs.slice(0, 6).map((item) => {
                          const active = item.id === brief?.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setSelectedBriefId(item.id);
                                setResult(null);
                              }}
                              className={`rounded-lg border px-2.5 py-2 text-left transition ${
                                active
                                  ? "border-accent bg-surface2"
                                  : "border-transparent hover:border-hairline hover:bg-canvas2"
                              }`}
                            >
                              <p className="line-clamp-2 text-[11px] leading-snug text-ink2">{item.title}</p>
                              <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.1em] text-ink3">
                                {item.created_at ? new Date(item.created_at).toLocaleDateString() : "brief"}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-[11px] leading-relaxed text-ink3">No briefs yet.</p>
                    )}
                  </Panel>

                  <Panel title="Quick actions">
                    <div className="grid gap-1.5">
                      {[
                        { href: `/projects/${projectId}/evidence`, label: "Evidence inspector", icon: <BookOpen className="h-3.5 w-3.5" /> },
                        { href: `/projects/${projectId}/graph`, label: "Research graph", icon: <Network className="h-3.5 w-3.5" /> },
                        { href: `/projects/${projectId}/experiments`, label: "Experiment planner", icon: <FlaskConical className="h-3.5 w-3.5" /> },
                        { href: `/projects/${projectId}/memory`, label: "Research memory", icon: <Quote className="h-3.5 w-3.5" /> },
                        { href: `/projects/${projectId}/papers`, label: "Source library", icon: <BookOpen className="h-3.5 w-3.5" /> },
                      ].map((action) => (
                        <Link
                          key={action.href}
                          href={action.href}
                          className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-[11px] text-ink2 transition hover:bg-surface2 hover:text-ink"
                        >
                          <span className="text-ink3">{action.icon}</span>
                          {action.label}
                          <ArrowRight className="ml-auto h-3 w-3 text-ink3" />
                        </Link>
                      ))}
                    </div>
                  </Panel>

                  <Panel title="Retrieval context" meta="provenance">
                    <div className="grid gap-3">
                      <div>
                        <p className="kicker">Sources</p>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-ink2">
                          {brief?.source_modes_used?.length
                            ? brief.source_modes_used.join(", ")
                            : activeSources.join(", ")}
                        </p>
                      </div>
                      <div className="border-t border-hairline-soft pt-3">
                        <p className="kicker">Provider</p>
                        <p className="mt-1.5 font-mono text-[10px] text-ink2">
                          {brief?.provider_used ?? provider ?? "auto"}
                        </p>
                      </div>
                      {brief?.provider_summary && (
                        <p className="border-t border-hairline-soft pt-3 text-[10px] leading-relaxed text-ink3">
                          {brief.provider_summary}
                        </p>
                      )}
                    </div>
                  </Panel>
                </aside>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
              <Panel title="Getting started" meta={isLoading ? "loading" : "empty"}>
                {isLoading ? (
                  <LoadingSpinner text="Loading project..." />
                ) : (
                  <div className="grid gap-6">
                    <p className="max-w-[64ch] text-[13px] leading-relaxed text-ink2">
                      Enter a research question above and run an investigation. Synora will search
                      the selected scholarly sources, extract claims, methods, datasets and
                      limitations, compare papers and return a citation-grounded brief.
                    </p>
                    <ol className="grid gap-0">
                      {[
                        "Search arXiv, PubMed, OpenAlex, Semantic Scholar, CORE and CrossRef in parallel.",
                        "Extract claims, methods, datasets and limitations with source quotations.",
                        "Compare papers in a methodology matrix.",
                        "Build a grounded brief and suggest research directions.",
                        "Turn the brief into an experiment plan.",
                      ].map((step, index) => (
                        <li
                          key={step}
                          className="grid grid-cols-[30px_1fr] gap-3 border-t border-hairline-soft py-3.5 first:border-t-0 first:pt-0"
                        >
                          <span className="font-mono text-[9px] text-accent">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="text-[12px] leading-relaxed text-ink2">{step}</span>
                        </li>
                      ))}
                    </ol>
                    <div className="flex flex-wrap gap-2">
                      <Link href={`/projects/${projectId}/papers`} className="btn btn-secondary">
                        Add a paper
                      </Link>
                      <Link href={`/projects/${projectId}/memory`} className="btn btn-secondary">
                        View memory
                      </Link>
                    </div>
                  </div>
                )}
              </Panel>
              <Panel title="Project" meta={project?.name ?? "loading"}>
                {project ? (
                  <div className="grid gap-2 text-[11px] text-ink3">
                    <p className="flex justify-between gap-3 border-t border-hairline-soft pt-2.5 first:border-t-0 first:pt-0">
                      <span>ID</span>
                      <span className="truncate font-mono text-ink2">{project.id}</span>
                    </p>
                    <p className="flex justify-between gap-3 border-t border-hairline-soft pt-2.5">
                      <span>Briefs</span>
                      <span className="font-mono text-ink2">{project.briefs?.length ?? 0}</span>
                    </p>
                    <p className="flex justify-between gap-3 border-t border-hairline-soft pt-2.5">
                      <span>Plans</span>
                      <span className="font-mono text-ink2">{project.experiment_plans?.length ?? 0}</span>
                    </p>
                    <p className="flex justify-between gap-3 border-t border-hairline-soft pt-2.5">
                      <span>Memory</span>
                      <span className="font-mono text-ink2">{project.memory?.length ?? 0}</span>
                    </p>
                  </div>
                ) : (
                  <LoadingSpinner text="Loading project..." />
                )}
              </Panel>
            </div>
          )}
        </div>
      </div>
    </SidebarLayout>
  );
}
