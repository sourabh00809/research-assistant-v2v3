"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { ArrowRight, ArrowUpRight, Plus, Search } from "lucide-react";
import type { Project, AdminHealth } from "../../lib/api";
import { useUser } from "../../components/AuthProvider";
import { useAuthGuard } from "../../components/useAuthGuard";
import { api, postApi } from "../../lib/api";
import {
  Panel,
  EmptyState,
  LoadingSpinner,
  ErrorBanner,
  NoticeBanner,
  PageHeader,
  StatStrip,
  StatusBadge,
} from "../../components/ui";
import SidebarLayout from "../../components/SidebarLayout";
import HealthCard from "../../components/HealthCard";

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useUser();
  const { isLoaded, isSignedIn } = useAuthGuard();
  const {
    data: projects,
    error: projectsError,
    mutate: refreshProjects,
    isLoading: projectsLoading,
  } = useSWR<Project[]>(isSignedIn ? "/api/v1/projects" : null, api);
  const { data: health, isLoading: healthLoading } = useSWR<AdminHealth>(
    isSignedIn ? "/api/v1/admin/health" : null,
    api
  );

  const [activeProjectId, setActiveProjectId] = useState<string>("");
  const [question, setQuestion] = useState("");
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [busyAction, setBusyAction] = useState("");
  const [expandedHealth, setExpandedHealth] = useState("");

  const active = projects?.find((p) => p.id === activeProjectId) ?? projects?.[0];

  const totals = useMemo(() => {
    const allBriefs = projects?.flatMap((p) => p.briefs ?? []) ?? [];
    const allEvidence = allBriefs.flatMap((b) => b.evidence_items ?? []);
    return {
      projects: projects?.length ?? 0,
      briefs: allBriefs.length,
      evidence: allEvidence.length,
      plans: projects?.reduce((sum, p) => sum + (p.experiment_plans?.length ?? 0), 0) ?? 0,
      agents:
        projects?.reduce(
          (sum, p) => sum + ((p as Project).autonomous_agents?.length ?? 0),
          0
        ) ?? 0,
      latestEvidence: allEvidence.slice(0, 5),
      latestPlans:
        projects
          ?.flatMap((p) => (p.experiment_plans ?? []).map((plan) => ({ plan, project: p })))
          .slice(0, 4) ?? [],
    };
  }, [projects]);

  async function withAction(label: string, work: () => Promise<void>) {
    setBusyAction(label);
    setErrorMessage("");
    setMessage("");
    try {
      await work();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusyAction("");
    }
  }

  async function createProject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("project_name") ?? "").trim();
    if (!name) return;
    await withAction("project", async () => {
      const project = await postApi<Project>("/api/v1/projects", {
        name,
        description: "Research workspace",
      });
      setActiveProjectId(project.id);
      await refreshProjects();
      setMessage(`Created ${project.name}.`);
      (event.target as HTMLFormElement).reset();
    });
  }

  async function runQuestion() {
    if (!active) return;
    if (!question.trim()) {
      setErrorMessage("Enter a research question first.");
      return;
    }
    await withAction("question", async () => {
      await postApi(`/api/projects/${active.id}/questions/run`, {
        question: question.trim(),
        max_papers: 6,
        use_memory: true,
      });
      await refreshProjects();
      router.push(`/projects/${active.id}/workspace`);
    });
  }

  if (!isLoaded) return <LoadingSpinner text="Loading..." />;
  if (!isSignedIn) return null;

  return (
    <SidebarLayout>
      <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <PageHeader
          eyebrow="Overview"
          title="Research overview"
          description={
            <>
              A quiet control room for questions, evidence and the next experiment.{" "}
              <span className="text-ink3">
                Signed in as {user?.primaryEmailAddress?.emailAddress ?? "Researcher"}.
              </span>
            </>
          }
          actions={
            <>
              <Link
                href={active ? `/projects/${active.id}/workspace#composer` : "/projects"}
                className="btn btn-secondary"
              >
                <Search className="h-3.5 w-3.5" />
                Open composer
              </Link>
              <Link href="/projects" className="btn btn-primary">
                <Plus className="h-3.5 w-3.5" />
                New investigation
              </Link>
            </>
          }
        />

        {(errorMessage || message || projectsError) && (
          <div className="mt-6 grid gap-3">
            {errorMessage && <ErrorBanner message={errorMessage} />}
            {projectsError && <ErrorBanner message="Could not load your projects. Check the connection and try again." />}
            {message && <NoticeBanner message={message} />}
          </div>
        )}

        <StatStrip
          className="mt-8"
          items={[
            { label: "Projects", value: totals.projects, detail: "workspaces" },
            { label: "Briefs", value: totals.briefs, detail: "grounded syntheses" },
            { label: "Evidence", value: totals.evidence, detail: "source-backed items" },
            { label: "Plans", value: totals.plans, detail: "experiment packs" },
            { label: "Agents", value: totals.agents, detail: "supervised workflows" },
          ]}
        />

        <div className="mt-9 grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="grid gap-6">
            <Panel
              title="Investigations"
              meta={`${projects?.length ?? 0} total`}
              actions={
                <Link href="/projects" className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink3 hover:text-accent">
                  View all
                </Link>
              }
            >
              {projectsLoading ? (
                <LoadingSpinner text="Loading investigations..." />
              ) : projects?.length ? (
                <div>
                  {projects.map((project, index) => {
                    const latest = project.briefs?.[0];
                    return (
                      <Link
                        key={project.id}
                        href={`/projects/${project.id}/workspace`}
                        className="group grid gap-3 border-t border-hairline-soft py-4 first:border-t-0 first:pt-0 sm:grid-cols-[30px_1fr_auto] sm:items-start"
                      >
                        <span className="pt-0.5 font-mono text-[10px] tracking-[0.12em] text-ink3">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-[14px] font-medium text-ink transition group-hover:text-accent">
                              {project.name}
                            </h3>
                            <StatusBadge value={latest ? "ready" : "pending"} />
                          </div>
                          <p className="mt-1 line-clamp-2 max-w-[62ch] text-[12px] leading-relaxed text-ink2">
                            {latest?.title ?? project.description ?? "Research workspace"}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[9px] uppercase tracking-[0.1em] text-ink3">
                            <span>{project.briefs?.length ?? 0} briefs</span>
                            <span>{project.experiment_plans?.length ?? 0} plans</span>
                            <span>{project.memory?.length ?? 0} memory</span>
                          </div>
                        </div>
                        <ArrowUpRight className="hidden h-4 w-4 text-ink3 transition group-hover:text-accent sm:block" />
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <EmptyState
                  text="Create your first investigation to begin connecting questions, evidence and experiments."
                  action={
                    <Link href="/projects" className="btn btn-primary">
                      <Plus className="h-3.5 w-3.5" />
                      Create a project
                    </Link>
                  }
                />
              )}
            </Panel>

            <div className="grid gap-6 md:grid-cols-2">
              <Panel
                title="Latest evidence"
                meta={active?.name ?? "No project"}
                actions={
                  active ? (
                    <Link
                      href={`/projects/${active.id}/evidence`}
                      className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink3 hover:text-accent"
                    >
                      Inspect
                    </Link>
                  ) : undefined
                }
              >
                {totals.latestEvidence.length ? (
                  <div className="grid gap-3">
                    {totals.latestEvidence.map((item) => (
                      <article key={item.id} className="border-t border-hairline-soft pt-3 first:border-t-0 first:pt-0">
                        <div className="flex items-center justify-between gap-2">
                          <StatusBadge value={item.extraction_type} />
                          <span className="truncate font-mono text-[8px] text-ink3" title={item.source_id}>
                            {item.source_id}
                          </span>
                        </div>
                        <p className="mt-2 line-clamp-3 text-[12px] leading-relaxed text-ink2">{item.claim}</p>
                      </article>
                    ))}
                  </div>
                ) : (
                  <EmptyState text="Run a question to populate source-backed evidence." />
                )}
              </Panel>

              <Panel
                title="Experiment plans"
                meta={`${totals.plans} total`}
                actions={
                  active ? (
                    <Link
                      href={`/projects/${active.id}/experiments`}
                      className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink3 hover:text-accent"
                    >
                      Open planner
                    </Link>
                  ) : undefined
                }
              >
                {totals.latestPlans.length ? (
                  <div className="grid gap-3">
                    {totals.latestPlans.map(({ plan, project }) => (
                      <Link
                        key={plan.id}
                        href={`/projects/${project.id}/experiments`}
                        className="group border-t border-hairline-soft pt-3 first:border-t-0 first:pt-0"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-[12px] font-medium text-ink group-hover:text-accent">
                            {plan.title || plan.objective || "Experiment plan"}
                          </h3>
                          <StatusBadge value={plan.status} />
                        </div>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-ink3">
                          {plan.objective}
                        </p>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <EmptyState text="Generate an experiment plan from a research brief." />
                )}
              </Panel>
            </div>
          </div>

          <aside className="grid gap-6">
            <Panel title="Start an investigation" meta="composer">
              {projects?.length ? (
                <div className="grid gap-3.5">
                  <label className="grid gap-1.5">
                    <span className="kicker">Project</span>
                    <select
                      value={active?.id ?? ""}
                      onChange={(e) => setActiveProjectId(e.target.value)}
                      className="input"
                    >
                      {projects.map((project) => (
                        <option key={project.id} value={project.id}>
                          {project.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="grid gap-1.5">
                    <span className="kicker">Research question</span>
                    <textarea
                      rows={4}
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="What do you want to understand?"
                      className="input resize-y leading-relaxed"
                    />
                  </label>

                  <div className="flex items-center justify-between gap-3 font-mono text-[8px] uppercase tracking-[0.12em] text-ink3">
                    <span>All six sources</span>
                    <span>Memory on</span>
                  </div>

                  <button
                    type="button"
                    onClick={runQuestion}
                    disabled={busyAction === "question" || !active}
                    className="btn btn-primary w-full !py-3"
                  >
                    {busyAction === "question" ? "Investigating..." : "Run investigation"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>

                  {active && (
                    <Link
                      href={`/projects/${active.id}/workspace#composer`}
                      className="text-center font-mono text-[9px] uppercase tracking-[0.14em] text-ink3 hover:text-accent"
                    >
                      Open full composer
                    </Link>
                  )}
                </div>
              ) : (
                <EmptyState text="Create a project to start investigating." />
              )}
            </Panel>

            <Panel title="New project" meta="quick start">
              <form className="grid gap-3" onSubmit={createProject}>
                <label className="grid gap-1.5">
                  <span className="kicker">Project name</span>
                  <input
                    className="input"
                    name="project_name"
                    placeholder="e.g., Retrieval quality review"
                    required
                  />
                </label>
                <button className="btn btn-secondary w-full" disabled={busyAction === "project"}>
                  {busyAction === "project" ? "Creating..." : "Create project"}
                </button>
              </form>
            </Panel>

            <Panel title="Platform health" meta={healthLoading ? "checking" : "online"}>
              <div className="grid gap-2.5">
                {["database", "redis_workers", "storage", "sandbox"].map((key) => (
                  <HealthCard
                    key={key}
                    name={key}
                    health={health}
                    expanded={expandedHealth === key}
                    onToggle={() => setExpandedHealth(expandedHealth === key ? "" : key)}
                  />
                ))}
              </div>
            </Panel>
          </aside>
        </div>
      </div>
    </SidebarLayout>
  );
}
