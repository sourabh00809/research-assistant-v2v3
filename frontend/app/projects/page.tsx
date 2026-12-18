"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { ArrowUpRight, Plus } from "lucide-react";
import type { Project } from "../../lib/api";
import { useAuthGuard } from "../../components/useAuthGuard";
import { api, postApi } from "../../lib/api";
import {
  Panel,
  EmptyState,
  LoadingSpinner,
  PageHeader,
  StatStrip,
  StatusBadge,
  ErrorBanner,
} from "../../components/ui";
import SidebarLayout from "../../components/SidebarLayout";

export default function ProjectsPage() {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuthGuard();
  const { data: projects, error, mutate, isLoading } = useSWR<Project[]>(
    isSignedIn ? "/api/v1/projects" : null,
    api
  );
  const [busy, setBusy] = useState(false);
  const [createError, setCreateError] = useState("");

  async function createProject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const description = String(form.get("description") ?? "").trim();
    if (!name) return;
    setBusy(true);
    setCreateError("");
    try {
      const project = await postApi<Project>("/api/v1/projects", {
        name,
        description: description || "Research workspace",
      });
      await mutate();
      router.push(`/projects/${project.id}/workspace`);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "Failed to create project");
    }
    setBusy(false);
  }

  if (!isLoaded) return <LoadingSpinner text="Loading..." />;
  if (!isSignedIn) return null;

  const totalBriefs = projects?.reduce((sum, p) => sum + (p.briefs?.length ?? 0), 0) ?? 0;
  const totalEvidence =
    projects?.reduce(
      (sum, p) => sum + (p.briefs?.flatMap((b) => b.evidence_items ?? []).length ?? 0),
      0
    ) ?? 0;
  const totalPlans = projects?.reduce((sum, p) => sum + (p.experiment_plans?.length ?? 0), 0) ?? 0;

  return (
    <SidebarLayout>
      <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <PageHeader
          eyebrow="Projects"
          title="Investigations"
          description="Each project is a research environment: a question, its evidence, its methodology matrix, its graph and its experiment plans."
          actions={
            <a href="#new-project" className="btn btn-primary">
              <Plus className="h-3.5 w-3.5" />
              New project
            </a>
          }
        />

        {error && <div className="mt-6"><ErrorBanner message="Failed to load projects." /></div>}

        <StatStrip
          className="mt-8"
          items={[
            { label: "Projects", value: projects?.length ?? 0, detail: "active workspaces" },
            { label: "Briefs", value: totalBriefs, detail: "grounded syntheses" },
            { label: "Evidence", value: totalEvidence, detail: "source-backed items" },
            { label: "Plans", value: totalPlans, detail: "experiment packs" },
          ]}
        />

        <div className="mt-9 grid gap-6 lg:grid-cols-[1fr_360px]">
          <Panel
            title="All projects"
            meta={`${projects?.length ?? 0} total`}
            actions={
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink3">
                Open to continue
              </span>
            }
          >
            {isLoading ? (
              <LoadingSpinner text="Loading projects..." />
            ) : projects?.length ? (
              <div>
                {projects.map((project, index) => {
                  const latest = project.briefs?.[0];
                  const evidenceCount =
                    project.briefs?.flatMap((b) => b.evidence_items ?? []).length ?? 0;
                  return (
                    <Link
                      key={project.id}
                      href={`/projects/${project.id}/workspace`}
                      className="group grid gap-3 border-t border-hairline-soft py-5 first:border-t-0 first:pt-0 sm:grid-cols-[34px_1fr_auto] sm:items-start"
                    >
                      <span className="pt-0.5 font-mono text-[10px] tracking-[0.12em] text-ink3">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-[24px] leading-tight tracking-[-0.02em] text-ink transition group-hover:text-accent">
                            {project.name}
                          </h3>
                          <StatusBadge value={latest ? "ready" : "pending"} />
                        </div>
                        <p className="mt-1.5 line-clamp-2 max-w-[64ch] text-[12px] leading-relaxed text-ink2">
                          {latest?.title ?? project.description ?? "No description"}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[9px] uppercase tracking-[0.1em] text-ink3">
                          <span>{project.briefs?.length ?? 0} briefs</span>
                          <span>{evidenceCount} evidence</span>
                          <span>{project.experiment_plans?.length ?? 0} plans</span>
                          <span>{project.memory?.length ?? 0} memory</span>
                        </div>
                      </div>
                      <span className="hidden items-center gap-1 font-mono text-[9px] uppercase tracking-[0.14em] text-ink3 transition group-hover:text-accent sm:inline-flex">
                        Open
                        <ArrowUpRight className="h-3 w-3" />
                      </span>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                text="Create your first research project. Every investigation begins with a question."
                action={
                  <a href="#new-project" className="btn btn-primary">
                    <Plus className="h-3.5 w-3.5" />
                    Create project
                  </a>
                }
              />
            )}
          </Panel>

          <aside className="grid gap-6">
            <Panel id="new-project" title="New project" meta="start here">
              {createError && <div className="mb-4"><ErrorBanner message={createError} /></div>}
              <form className="grid gap-4" onSubmit={createProject}>
                <label className="grid gap-1.5">
                  <span className="kicker">Project name</span>
                  <input
                    className="input"
                    name="name"
                    placeholder="e.g., Retrieval quality review"
                    required
                  />
                </label>
                <label className="grid gap-1.5">
                  <span className="kicker">Description</span>
                  <textarea
                    className="input resize-y"
                    name="description"
                    rows={3}
                    placeholder="What is this investigation about?"
                  />
                </label>
                <button className="btn btn-primary w-full" disabled={busy}>
                  {busy ? "Creating..." : "Create project"}
                </button>
              </form>
              <p className="mt-4 border-t border-hairline-soft pt-3 text-[11px] leading-relaxed text-ink3">
                A project holds briefs, evidence, memory, source papers, graph nodes and experiment
                plans.
              </p>
            </Panel>

            <Panel title="What lives inside" meta="structure">
              <dl className="grid gap-3">
                {[
                  ["Question", "The root of the investigation."],
                  ["Brief", "A grounded synthesis with findings."],
                  ["Evidence", "Claims, methods, datasets, limitations."],
                  ["Graph", "Relationships across the whole project."],
                  ["Plan", "A reproducible experiment design."],
                ].map(([term, definition]) => (
                  <div key={term} className="border-t border-hairline-soft pt-3 first:border-t-0 first:pt-0">
                    <dt className="text-[12px] font-medium text-ink">{term}</dt>
                    <dd className="mt-0.5 text-[11px] leading-relaxed text-ink3">{definition}</dd>
                  </div>
                ))}
              </dl>
            </Panel>
          </aside>
        </div>
      </div>
    </SidebarLayout>
  );
}
