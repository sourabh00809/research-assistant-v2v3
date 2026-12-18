"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import useSWR from "swr";
import { ArrowLeft, ArrowUpRight, Search } from "lucide-react";
import type { Project } from "../../../../lib/api";
import { useAuthGuard } from "../../../../components/useAuthGuard";
import { api } from "../../../../lib/api";
import {
  PageHeader,
  EmptyState,
  LoadingSpinner,
  StatusBadge,
  ScoreMeter,
  ErrorBanner,
} from "../../../../components/ui";
import SidebarLayout from "../../../../components/SidebarLayout";

function confidenceText(item: { confidence?: string; confidence_score?: number }) {
  if (typeof item.confidence_score === "number") return item.confidence_score.toFixed(2);
  return item.confidence ?? "—";
}

export default function EvidencePage() {
  const params = useParams();
  const { isLoaded, isSignedIn } = useAuthGuard();
  const projectId = params.id as string;
  const { data: projects, error, isLoading } = useSWR<Project[]>(
    isSignedIn ? "/api/v1/projects" : null,
    api
  );

  const project = projects?.find((p) => p.id === projectId);
  const allEvidence = useMemo(
    () => project?.briefs?.flatMap((b) => b.evidence_items ?? []) ?? [],
    [project]
  );

  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>("");

  const types = useMemo(() => {
    const counts = new Map<string, number>();
    allEvidence.forEach((item) => {
      counts.set(item.extraction_type, (counts.get(item.extraction_type) ?? 0) + 1);
    });
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [allEvidence]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return allEvidence.filter((item) => {
      if (filter !== "all" && item.extraction_type !== filter) return false;
      if (!query) return true;
      return (
        item.claim.toLowerCase().includes(query) ||
        item.source_id.toLowerCase().includes(query) ||
        (item.source_quote ?? "").toLowerCase().includes(query)
      );
    });
  }, [allEvidence, filter, search]);

  const selected =
    filtered.find((item) => item.id === selectedId) ?? filtered[0] ?? allEvidence[0] ?? null;

  if (!isLoaded) return <SidebarLayout><LoadingSpinner text="Loading evidence..." /></SidebarLayout>;
  if (!isSignedIn) return null;

  if (isLoading) return <SidebarLayout><LoadingSpinner text="Loading evidence..." /></SidebarLayout>;

  return (
    <SidebarLayout>
      <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <PageHeader
          eyebrow={`Projects / ${project?.name ?? "Workspace"}`}
          title="Evidence inspector"
          description={
            <>
              {allEvidence.length} evidence items across {project?.briefs?.length ?? 0} briefs.
              Inspect the claim, the original quotation and the retrieval path without losing your
              place.
            </>
          }
          actions={
            <>
              <Link href={`/projects/${projectId}/workspace`} className="btn btn-secondary">
                <ArrowLeft className="h-3.5 w-3.5" />
                Workspace
              </Link>
              <Link href={`/projects/${projectId}/graph`} className="btn btn-secondary">
                Research graph
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </>
          }
        />

        {error && <div className="mt-6"><ErrorBanner message="Failed to load evidence." /></div>}

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1 sm:max-w-[320px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink3" />
            <input
              className="input !pl-9"
              placeholder="Search claims, sources, quotations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search evidence"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`rounded-full border px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] transition ${
                filter === "all"
                  ? "border-accent bg-surface2 text-accent"
                  : "border-hairline bg-canvas2 text-ink2 hover:border-ink3 hover:text-ink"
              }`}
            >
              All <span className="ml-1 text-ink3">{allEvidence.length}</span>
            </button>
            {types.map(([type, count]) => (
              <button
                key={type}
                type="button"
                onClick={() => setFilter(type)}
                className={`rounded-full border px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] transition ${
                  filter === type
                    ? "border-accent bg-surface2 text-accent"
                    : "border-hairline bg-canvas2 text-ink2 hover:border-ink3 hover:text-ink"
                }`}
              >
                {type.replace(/_/g, " ")} <span className="ml-1 text-ink3">{count}</span>
              </button>
            ))}
          </div>
          <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.12em] text-ink3">
            {filtered.length} of {allEvidence.length}
          </span>
        </div>

        {filtered.length && selected ? (
          <div className="mt-6 grid gap-5 lg:grid-cols-[380px_1fr]">
            <div className="panel flex max-h-[420px] flex-col overflow-hidden lg:max-h-[calc(100vh-230px)]">
              <div className="border-b border-hairline px-4 py-3">
                <p className="kicker">Evidence items</p>
              </div>
              <div className="flex-1 overflow-y-auto p-2">
                {filtered.map((item, index) => {
                  const active = item.id === selected.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`mb-1.5 w-full rounded-lg border p-3 text-left transition last:mb-0 ${
                        active
                          ? "border-accent bg-surface2"
                          : "border-transparent hover:border-hairline hover:bg-canvas2"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <StatusBadge value={item.extraction_type} />
                        <span className="font-mono text-[8px] text-ink3">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <p className="mt-2 line-clamp-3 text-[12px] leading-relaxed text-ink2">{item.claim}</p>
                      <div className="mt-2 flex items-center justify-between gap-2 font-mono text-[8px] text-ink3">
                        <span className="truncate">{item.source_id}</span>
                        <span>{confidenceText(item)}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <article className="panel self-start p-5 sm:p-7 lg:sticky lg:top-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <StatusBadge value={selected.extraction_type} />
                  <span className="font-mono text-[9px] text-ink3">{selected.id}</span>
                </div>
                <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink3">
                  confidence {confidenceText(selected)}
                </span>
              </div>

              <h2 className="mt-5 max-w-[34ch] font-display text-[28px] leading-[1.1] tracking-[-0.03em] text-ink sm:text-[34px]">
                {selected.claim}
              </h2>

              <div className="mt-6 grid gap-5 border-t border-hairline-soft pt-5 sm:grid-cols-2">
                <div>
                  <p className="kicker">Source</p>
                  <p className="mt-2 break-words font-mono text-[10px] leading-relaxed text-ink2">
                    {selected.source_id}
                  </p>
                  <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.12em] text-ink3">
                    {selected.source_type ?? "source"}
                    {selected.page_number ? ` · page ${selected.page_number}` : ""}
                  </p>
                  {selected.source_badges?.length ? (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {selected.source_badges.map((badge) => (
                        <span key={badge} className="rounded border border-hairline px-1.5 py-0.5 font-mono text-[8px] text-ink3">
                          {badge}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
                <div className="grid gap-4">
                  <ScoreMeter label="Confidence" value={selected.confidence_score} />
                  <ScoreMeter
                    label="Semantic similarity"
                    value={selected.semantic_score}
                    tone="var(--accent-2)"
                  />
                  {selected.keyword_score != null && (
                    <ScoreMeter label="Keyword score" value={selected.keyword_score} tone="var(--violet)" />
                  )}
                </div>
              </div>

              {selected.source_quote ? (
                <figure className="mt-6 border-l border-accent pl-4">
                  <blockquote className="text-[13px] italic leading-relaxed text-ink2">
                    “{selected.source_quote}”
                  </blockquote>
                  <figcaption className="mt-2 font-mono text-[8px] uppercase tracking-[0.14em] text-ink3">
                    Original source quotation
                  </figcaption>
                </figure>
              ) : (
                <p className="mt-6 border-l border-hairline pl-4 text-[12px] leading-relaxed text-ink3">
                  No source quotation was recorded for this item.
                </p>
              )}

              <div className="mt-6 border-t border-hairline-soft pt-4">
                <p className="kicker">Retrieval trace</p>
                <dl className="mt-3 grid gap-0 sm:grid-cols-2">
                  {[
                    ["Retrieval method", selected.retrieval_method ?? "not recorded"],
                    ["Extraction method", selected.extraction_method ?? "not recorded"],
                    ["Source span", selected.source_span || "not recorded"],
                    ["Chunk", selected.chunk_id ?? "not recorded"],
                    ["Paper", selected.paper_id ?? "not recorded"],
                    ["Page", selected.page_number != null ? String(selected.page_number) : "not recorded"],
                  ].map(([term, value]) => (
                    <div key={term} className="border-t border-hairline-soft py-2.5 first:border-t-0 sm:first:border-t">
                      <dt className="font-mono text-[8px] uppercase tracking-[0.12em] text-ink3">{term}</dt>
                      <dd className="mt-1 break-words font-mono text-[10px] text-ink2">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {selected.support && (
                <div className="mt-5 border-t border-hairline-soft pt-4">
                  <p className="kicker">Support</p>
                  <p className="mt-2 text-[12px] leading-relaxed text-ink2">{selected.support}</p>
                </div>
              )}

              <p className="mt-6 border-t border-hairline-soft pt-4 font-mono text-[8px] uppercase leading-relaxed tracking-[0.12em] text-ink3">
                Provenance is part of the interface. If a field is missing, it is shown as not
                recorded rather than inferred.
              </p>
            </article>
          </div>
        ) : (
          <div className="mt-6">
            <EmptyState
              text={
                search || filter !== "all"
                  ? "No evidence matches your filters."
                  : "Run a research question to populate evidence."
              }
            />
          </div>
        )}
      </div>
    </SidebarLayout>
  );
}
