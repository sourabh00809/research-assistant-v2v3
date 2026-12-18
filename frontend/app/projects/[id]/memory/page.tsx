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
  Panel,
  EmptyState,
  StatusBadge,
  LoadingSpinner,
  PageHeader,
  ErrorBanner,
} from "../../../../components/ui";
import SidebarLayout from "../../../../components/SidebarLayout";

export default function MemoryPage() {
  const params = useParams();
  const { isLoaded, isSignedIn } = useAuthGuard();
  const projectId = params.id as string;
  const { data: projects, error, isLoading } = useSWR<Project[]>(
    isSignedIn ? "/api/v1/projects" : null,
    api
  );
  const project = projects?.find((p) => p.id === projectId);
  const memory = useMemo(() => project?.memory ?? [], [project]);

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const kinds = useMemo(() => {
    const counts = new Map<string, number>();
    memory.forEach((item) => counts.set(item.kind, (counts.get(item.kind) ?? 0) + 1));
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [memory]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return memory.filter((item) => {
      if (filter !== "all" && item.kind !== filter) return false;
      if (!query) return true;
      return (
        item.content.toLowerCase().includes(query) ||
        (item.tags ?? []).some((tag) => tag.toLowerCase().includes(query)) ||
        (item.source_ids ?? []).some((id) => id.toLowerCase().includes(query))
      );
    });
  }, [memory, filter, search]);

  if (!isLoaded) return <SidebarLayout><LoadingSpinner text="Loading research memory..." /></SidebarLayout>;
  if (!isSignedIn) return null;

  if (isLoading) return <SidebarLayout><LoadingSpinner text="Loading research memory..." /></SidebarLayout>;

  if (error)
    return (
      <SidebarLayout>
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          <ErrorBanner message="Failed to load research memory." />
        </div>
      </SidebarLayout>
    );

  return (
    <SidebarLayout>
      <div className="mx-auto max-w-[1120px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <PageHeader
          eyebrow={`Projects / ${project?.name ?? "Workspace"}`}
          title="Research memory"
          description="Claims, gaps, methods and hypotheses that carry across investigations. Memory is reused as context when you run a new question."
          actions={
            <>
              <Link href={`/projects/${projectId}/workspace`} className="btn btn-secondary">
                <ArrowLeft className="h-3.5 w-3.5" />
                Workspace
              </Link>
              <Link href={`/projects/${projectId}/workspace#composer`} className="btn btn-primary">
                New investigation
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </>
          }
        >
          <div className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Saved items", value: memory.length, detail: "in this project" },
              { label: "Kinds", value: kinds.length, detail: "distinct types" },
              {
                label: "With sources",
                value: memory.filter((item) => (item.source_ids?.length ?? 0) > 0).length,
                detail: "linked evidence",
              },
              {
                label: "Active",
                value: memory.filter((item) => (item.status ?? "active") === "active").length,
                detail: "available to retrieval",
              },
            ].map((item) => (
              <div key={item.label} className="border-t border-hairline pt-3">
                <p className="kicker">{item.label}</p>
                <p className="mt-1.5 font-display text-[30px] leading-none tracking-tightest text-ink">
                  {item.value}
                </p>
                <p className="mt-1 text-[10px] text-ink3">{item.detail}</p>
              </div>
            ))}
          </div>
        </PageHeader>

        {memory.length ? (
          <>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <div className="relative min-w-[220px] flex-1 sm:max-w-[320px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink3" />
                <input
                  className="input !pl-9"
                  placeholder="Search memory..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search research memory"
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
                  All <span className="ml-1 text-ink3">{memory.length}</span>
                </button>
                {kinds.map(([kind, count]) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => setFilter(kind)}
                    className={`rounded-full border px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] transition ${
                      filter === kind
                        ? "border-accent bg-surface2 text-accent"
                        : "border-hairline bg-canvas2 text-ink2 hover:border-ink3 hover:text-ink"
                    }`}
                  >
                    {kind.replace(/_/g, " ")} <span className="ml-1 text-ink3">{count}</span>
                  </button>
                ))}
              </div>
              <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.12em] text-ink3">
                {filtered.length} of {memory.length}
              </span>
            </div>

            {filtered.length ? (
              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {filtered.map((item) => (
                  <article key={item.id} className="panel p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <StatusBadge value={item.kind} />
                      <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-ink3">
                        {item.created_at ? new Date(item.created_at).toLocaleDateString() : ""}
                      </span>
                    </div>
                    <p className="mt-3 text-[12px] leading-relaxed text-ink2">{item.content}</p>

                    {item.tags?.length ? (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-hairline bg-canvas2 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.08em] text-ink3"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    ) : null}

                    {item.source_ids?.length ? (
                      <div className="mt-3 border-t border-hairline-soft pt-2.5">
                        <p className="kicker">Sources</p>
                        <p className="mt-1 break-words font-mono text-[9px] leading-relaxed text-ink3">
                          {item.source_ids.join(", ")}
                        </p>
                      </div>
                    ) : null}
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-5">
                <EmptyState text="No memory items match your search or filter." />
              </div>
            )}
          </>
        ) : (
          <div className="mt-7">
            <Panel title="Memory is empty" meta="builds over time">
              <EmptyState
                text="Run investigations to automatically build research memory. Findings, gaps, methods and hypotheses are saved here and reused as context in later questions."
                action={
                  <Link href={`/projects/${projectId}/workspace#composer`} className="btn btn-primary">
                    Run an investigation
                  </Link>
                }
              />
            </Panel>
          </div>
        )}
      </div>
    </SidebarLayout>
  );
}
