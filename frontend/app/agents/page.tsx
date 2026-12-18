"use client";

import { useState } from "react";
import useSWR from "swr";
import {
  Bot,
  Check,
  Clipboard,
  Cpu,
  FolderOpen,
  Play,
  Plus,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import type { Project, AgentAudit, AgentRun } from "../../lib/api";
import { api, postApi } from "../../lib/api";
import { useAuthGuard } from "../../components/useAuthGuard";
import {
  Panel,
  EmptyState,
  LoadingSpinner,
  PageHeader,
  StatusBadge,
  ErrorBanner,
  NoticeBanner,
} from "../../components/ui";
import SidebarLayout from "../../components/SidebarLayout";
import AgentRunCard from "../../components/AgentRunCard";

export default function AgentsPage() {
  const { isLoaded, isSignedIn } = useAuthGuard();
  const { data: projects, mutate: refreshProjects, isLoading } = useSWR<Project[]>(
    isSignedIn ? "/api/v1/projects" : null,
    api
  );
  const [busyAction, setBusyAction] = useState("");
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [audit, setAudit] = useState<AgentAudit | null>(null);
  const [copied, setCopied] = useState(false);

  const active = projects?.[0];
  const agents = active?.autonomous_agents ?? [];
  const agentRuns = active?.autonomous_agent_runs ?? [];
  const artifacts = active?.execution_artifacts ?? [];
  const pendingRun = agentRuns.find((run) =>
    run.decisions?.some((decision) => decision.requires_approval && !decision.approved)
  );
  const runnableRun = pendingRun ?? agentRuns[0];
  const pendingCount = agentRuns.filter((run) =>
    run.decisions?.some((decision) => decision.requires_approval && !decision.approved)
  ).length;

  async function withAction(label: string, work: () => Promise<void>) {
    setBusyAction(label);
    setMessage("");
    setErrorMessage("");
    try {
      await work();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBusyAction("");
    }
  }

  async function createAgent(type: string) {
    if (!active) return;
    await withAction(type, async () => {
      await postApi(`/api/v1/projects/${active.id}/agents`, {
        type,
        name: type.replace(/_/g, " "),
        goal: "Prepare approved research workflow",
        schedule: "weekly",
      });
      await refreshProjects();
      setMessage(`Created ${type.replace(/_/g, " ")}.`);
    });
  }

  async function runAgentStep() {
    if (!active || !runnableRun) return;
    await withAction("step", async () => {
      await postApi(`/api/v1/agent-runs/${runnableRun.id}/step?project_id=${active.id}`, {});
      await refreshProjects();
    });
  }

  async function approveRun(run: AgentRun) {
    if (!active) return;
    await withAction(`approve-${run.id}`, async () => {
      await postApi(`/api/v1/agent-runs/${run.id}/approve?project_id=${active.id}`, {});
      await refreshProjects();
    });
  }

  async function loadAudit(run: AgentRun) {
    if (!active) return;
    await withAction(`audit-${run.id}`, async () => {
      setAudit(await api<AgentAudit>(`/api/v1/agent-runs/${run.id}/audit?project_id=${active.id}`));
    });
  }

  async function copyAudit() {
    if (!audit) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(audit, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  if (!isLoaded) return <SidebarLayout><LoadingSpinner text="Loading agents..." /></SidebarLayout>;
  if (!isSignedIn) return null;

  if (isLoading) return <SidebarLayout><LoadingSpinner text="Loading agents..." /></SidebarLayout>;

  return (
    <SidebarLayout>
      <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <PageHeader
          eyebrow="Automations"
          title="Agent control room"
          description="Supervised research agents that monitor literature, draft hypotheses and prepare experiments. Every consequential decision waits for approval."
          actions={
            <>
              <button
                type="button"
                onClick={() => refreshProjects()}
                className="btn btn-secondary"
                disabled={!active}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!runnableRun || busyAction === "step"}
                onClick={runAgentStep}
              >
                <Play className="h-3.5 w-3.5" />
                {busyAction === "step" ? "Running..." : "Run step"}
              </button>
            </>
          }
        >
          <div className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Agents", value: agents.length, detail: "configured" },
              { label: "Runs", value: agentRuns.length, detail: "recorded" },
              { label: "Pending", value: pendingCount, detail: "awaiting approval" },
              { label: "Artifacts", value: artifacts.length, detail: "sandbox outputs" },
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

        {(message || errorMessage) && (
          <div className="mt-6 grid gap-3">
            {errorMessage && <ErrorBanner message={errorMessage} />}
            {message && <NoticeBanner message={message} />}
          </div>
        )}

        {!active && (
          <div className="mt-6">
            <ErrorBanner message="Create a project first. Agents operate inside a research project." />
          </div>
        )}

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="grid gap-6">
            <Panel title="Create an agent" meta="supervised" actions={<Bot className="h-4 w-4 text-ink3" />}>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  {
                    type: "literature_monitor",
                    title: "Literature monitor",
                    detail: "Track new papers against the project question.",
                  },
                  {
                    type: "experiment_runner",
                    title: "Experiment runner",
                    detail: "Prepare sandboxed runs for approved plans.",
                  },
                ].map((option) => (
                  <button
                    key={option.type}
                    type="button"
                    disabled={!active || busyAction === option.type}
                    onClick={() => createAgent(option.type)}
                    className="rounded-lg border border-hairline bg-canvas2 p-3.5 text-left transition hover:border-ink3 disabled:opacity-50"
                  >
                    <span className="flex items-center gap-2 text-[12px] font-medium text-ink">
                      <Plus className="h-3.5 w-3.5 text-accent" />
                      {busyAction === option.type ? "Creating..." : option.title}
                    </span>
                    <span className="mt-1.5 block text-[10px] leading-relaxed text-ink3">
                      {option.detail}
                    </span>
                  </button>
                ))}
              </div>

              {agents.length ? (
                <div className="mt-5 border-t border-hairline-soft pt-4">
                  <p className="kicker mb-2">Configured agents</p>
                  <div className="grid gap-1.5">
                    {agents.map((agent) => (
                      <div
                        key={agent.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-hairline bg-canvas2 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-ink2">{agent.name}</p>
                          <p className="truncate font-mono text-[8px] uppercase tracking-[0.1em] text-ink3">
                            {agent.type.replace(/_/g, " ")} · {agent.schedule || "manual"}
                          </p>
                        </div>
                        <StatusBadge value={agent.status} />
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </Panel>

            <Panel title="Agent runs" meta={`${agentRuns.length} total`}>
              {agentRuns.length ? (
                <div className="grid gap-3 md:grid-cols-2">
                  {agentRuns.map((run) => (
                    <AgentRunCard
                      key={run.id}
                      run={run}
                      busyAction={busyAction}
                      onApprove={() => approveRun(run)}
                      onAudit={() => loadAudit(run)}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  text="Create a monitor or runner, then run a step to begin a supervised workflow."
                  action={
                    active ? (
                      <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={busyAction === "literature_monitor"}
                        onClick={() => createAgent("literature_monitor")}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Create monitor
                      </button>
                    ) : undefined
                  }
                />
              )}
            </Panel>

            <Panel title="Execution artifacts" meta={`${artifacts.length} total`}>
              {artifacts.length ? (
                <div className="grid gap-3 md:grid-cols-2">
                  {artifacts.map((artifact) => (
                    <article
                      key={artifact.id}
                      className="rounded-lg border border-hairline bg-canvas2 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <StatusBadge value={artifact.kind} />
                        <span className="truncate font-mono text-[8px] text-ink3">
                          {artifact.run_id ?? artifact.id}
                        </span>
                      </div>
                      <p className="mt-2 line-clamp-3 text-[11px] leading-relaxed text-ink2">
                        {artifact.content || artifact.path || "Stored artifact"}
                      </p>
                      {artifact.path && (
                        <p className="mt-2 truncate font-mono text-[8px] text-ink3" title={artifact.path}>
                          {artifact.path}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <EmptyState text="Sandbox runs generate artifacts here." />
              )}
            </Panel>
          </div>

          <aside className="grid gap-6 self-start lg:sticky lg:top-6">
            <Panel
              title="Audit log"
              meta={audit ? "loaded" : "empty"}
              actions={
                audit ? (
                  <button
                    type="button"
                    onClick={copyAudit}
                    className="inline-flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.12em] text-ink3 transition hover:text-ink"
                  >
                    {copied ? <Check className="h-3 w-3 text-ok" /> : <Clipboard className="h-3 w-3" />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                ) : undefined
              }
            >
              {audit ? (
                <pre className="max-h-[420px] overflow-auto rounded-lg border border-hairline bg-canvas p-3 font-mono text-[9px] leading-relaxed text-ink2">
                  {JSON.stringify(audit, null, 2)}
                </pre>
              ) : (
                <EmptyState text="Select Audit on an agent run to inspect its decision history." />
              )}
            </Panel>

            <Panel title="Guardrails" meta="human in the loop">
              <div className="grid gap-3">
                {[
                  ["Approval gates", "Consequential actions pause until a researcher approves them."],
                  ["Audit trail", "Every decision records its action, reason and evidence."],
                  ["Scoped work", "Agents operate inside one project and its stored sources."],
                  ["Reviewable output", "Artifacts stay in the project for inspection."],
                ].map(([term, definition]) => (
                  <div key={term} className="border-t border-hairline-soft pt-2.5 first:border-t-0 first:pt-0">
                    <p className="flex items-center gap-1.5 text-[11px] font-medium text-ink">
                      <ShieldCheck className="h-3 w-3 text-ok" />
                      {term}
                    </p>
                    <p className="mt-0.5 pl-[18px] text-[10px] leading-relaxed text-ink3">{definition}</p>
                  </div>
                ))}
              </div>
            </Panel>

            {active && (
              <Panel title="Active project" meta="scope">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-md border border-hairline bg-canvas2 text-ink3">
                    <FolderOpen className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[12px] text-ink2">{active.name}</p>
                    <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-ink3">
                      {active.briefs?.length ?? 0} briefs · {artifacts.length} artifacts
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2 border-t border-hairline-soft pt-3 font-mono text-[8px] uppercase tracking-[0.12em] text-ink3">
                  <Cpu className="h-3 w-3" />
                  deterministic local orchestrator
                </div>
              </Panel>
            )}
          </aside>
        </div>
      </div>
    </SidebarLayout>
  );
}
