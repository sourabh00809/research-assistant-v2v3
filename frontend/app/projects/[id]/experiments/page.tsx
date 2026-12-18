"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import useSWR from "swr";
import {
  ArrowLeft,
  ArrowUpRight,
  Beaker,
  Check,
  Clipboard,
  Download,
  FileCode2,
  FlaskConical,
  Plus,
  ShieldCheck,
  Target,
  TriangleAlert,
} from "lucide-react";
import type { ExperimentPlan, Project } from "../../../../lib/api";
import { useAuthGuard } from "../../../../components/useAuthGuard";
import { api, postApi } from "../../../../lib/api";
import {
  Panel,
  EmptyState,
  LoadingSpinner,
  PageHeader,
  StatusBadge,
  ErrorBanner,
  ScoreMeter,
} from "../../../../components/ui";
import SidebarLayout from "../../../../components/SidebarLayout";

function entryLabel(entry: string | { name?: string }): string {
  if (typeof entry === "string") return entry;
  return entry.name ?? "unnamed";
}

function entryDetail(
  entry: string | { name?: string; description?: string; rationale?: string; formula?: string }
): string {
  if (typeof entry === "string") return "";
  return entry.rationale || entry.description || entry.formula || "";
}

function ChipList({
  label,
  items,
  empty,
}: {
  label: string;
  items: (string | { name?: string })[];
  empty: string;
}) {
  return (
    <div>
      <p className="kicker">{label}</p>
      {items.length ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {items.map((item, index) => (
            <span
              key={`${entryLabel(item)}-${index}`}
              title={entryDetail(item) || undefined}
              className="rounded-full border border-hairline bg-canvas2 px-2.5 py-1 text-[10px] text-ink2"
            >
              {entryLabel(item)}
            </span>
          ))}
        </div>
      ) : (
        <p className="mt-2 text-[11px] text-ink3">{empty}</p>
      )}
    </div>
  );
}

function PlanCard({
  plan,
  busy,
  script,
  onGenerateScript,
  projectId,
}: {
  plan: ExperimentPlan;
  busy: string;
  script?: string;
  onGenerateScript: () => void;
  projectId: string;
}) {
  const [copied, setCopied] = useState(false);
  const [showScript, setShowScript] = useState(false);
  const datasets = plan.datasets ?? [];
  const baselines = plan.baselines ?? [];
  const metrics = plan.metrics ?? [];
  const generated = script ?? plan.generated_script ?? "";
  const isGenerating = busy === `script-${plan.id}`;

  async function copyScript() {
    try {
      await navigator.clipboard.writeText(generated);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <article className="panel overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-hairline-soft px-5 py-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge value={plan.status} />
            <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-ink3">
              {plan.domain ?? "general"} · {plan.task ?? "research"}
            </span>
          </div>
          <h2 className="mt-2.5 font-display text-[26px] leading-tight tracking-[-0.025em] text-ink">
            {plan.title || plan.objective || "Experiment plan"}
          </h2>
        </div>
        <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-ink3">
          {plan.created_at ? new Date(plan.created_at).toLocaleDateString() : "draft"}
        </span>
      </div>

      <div className="grid gap-5 p-5">
        {plan.objective && (
          <p className="max-w-[78ch] text-[13px] leading-relaxed text-ink2">{plan.objective}</p>
        )}

        {plan.hypothesis && (
          <div className="rounded-lg border border-hairline bg-canvas2 px-4 py-3">
            <p className="kicker">Hypothesis</p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-ink2">{plan.hypothesis}</p>
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-3">
          <ChipList label="Datasets" items={datasets} empty="No datasets specified." />
          <ChipList label="Baselines" items={baselines} empty="No baselines specified." />
          <ChipList label="Metrics" items={metrics} empty="No metrics specified." />
        </div>

        <div className="grid gap-5 border-t border-hairline-soft pt-4 sm:grid-cols-2">
          <div>
            <p className="kicker">Ablations</p>
            {plan.ablation_config?.variables?.length || plan.ablations?.length ? (
              <ul className="mt-2 grid gap-1.5">
                {(plan.ablation_config?.variables ?? plan.ablations ?? []).map((item, index) => (
                  <li key={`${item}-${index}`} className="flex gap-2 text-[11px] leading-relaxed text-ink2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-violet" />
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-[11px] text-ink3">No ablation variables.</p>
            )}
          </div>
          <div>
            <p className="kicker">Validation</p>
            {plan.validation_plan?.strategy ? (
              <div className="mt-2 grid gap-2">
                <p className="text-[11px] leading-relaxed text-ink2">{plan.validation_plan.strategy}</p>
                <div className="flex flex-wrap gap-1.5">
                  {(plan.validation_plan.statistical_tests ?? []).map((test) => (
                    <span
                      key={test}
                      className="rounded border border-hairline px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.08em] text-ink3"
                    >
                      {test.replace(/_/g, " ")}
                    </span>
                  ))}
                </div>
              </div>
            ) : plan.statistical_validation?.length ? (
              <ul className="mt-2 grid gap-1.5">
                {plan.statistical_validation.map((item, index) => (
                  <li key={`${item}-${index}`} className="text-[11px] leading-relaxed text-ink2">
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-[11px] text-ink3">No validation plan recorded.</p>
            )}
          </div>
        </div>

        {plan.risks?.length ? (
          <div className="border-t border-hairline-soft pt-4">
            <p className="kicker">Risks</p>
            <ul className="mt-2 grid gap-1.5">
              {plan.risks.map((risk, index) => (
                <li key={`${risk}-${index}`} className="flex gap-2 text-[11px] leading-relaxed text-ink2">
                  <TriangleAlert className="mt-0.5 h-3 w-3 shrink-0 text-warn" />
                  {risk}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-2 border-t border-hairline-soft pt-4">
          <button
            type="button"
            onClick={onGenerateScript}
            disabled={isGenerating}
            className="btn btn-secondary !py-2 text-[11px]"
          >
            <FileCode2 className="h-3.5 w-3.5" />
            {isGenerating ? "Generating..." : generated ? "Regenerate script" : "Generate script"}
          </button>
          <a
            href={`/api/projects/${projectId}/experiment-plans/${plan.id}/export.md`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-secondary !py-2 text-[11px]"
          >
            <Download className="h-3.5 w-3.5" />
            Export markdown
          </a>
          {generated && (
            <button
              type="button"
              onClick={() => setShowScript((value) => !value)}
              className="btn btn-ghost !py-2 text-[11px]"
            >
              {showScript ? "Hide script" : "View script"}
            </button>
          )}
          <span className="ml-auto font-mono text-[8px] uppercase tracking-[0.12em] text-ink3">
            {plan.id}
          </span>
        </div>

        {showScript && generated && (
          <div className="overflow-hidden rounded-lg border border-hairline bg-canvas">
            <div className="flex items-center justify-between border-b border-hairline px-3 py-2">
              <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-ink3">
                generated_script.py
              </span>
              <button
                type="button"
                onClick={copyScript}
                className="inline-flex items-center gap-1.5 rounded px-1.5 py-1 font-mono text-[8px] uppercase tracking-[0.12em] text-ink3 transition hover:bg-surface2 hover:text-ink"
              >
                {copied ? <Check className="h-3 w-3 text-ok" /> : <Clipboard className="h-3 w-3" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <pre className="max-h-[420px] overflow-auto p-3 font-mono text-[10px] leading-relaxed text-ink2">
              {generated}
            </pre>
          </div>
        )}
      </div>
    </article>
  );
}

export default function ExperimentsPage() {
  const params = useParams();
  const { isLoaded, isSignedIn } = useAuthGuard();
  const projectId = params.id as string;
  const { data: projects, mutate, isLoading } = useSWR<Project[]>(
    isSignedIn ? "/api/v1/projects" : null,
    api
  );
  const [busy, setBusy] = useState("");
  const [scripts, setScripts] = useState<Record<string, string>>({});
  const [error, setError] = useState("");

  const project = projects?.find((p) => p.id === projectId);
  const plans = useMemo(() => project?.experiment_plans ?? [], [project]);
  const latestBrief = project?.briefs?.[0];

  const totals = useMemo(
    () => ({
      datasets: plans.reduce((sum, plan) => sum + (plan.datasets?.length ?? 0), 0),
      baselines: plans.reduce((sum, plan) => sum + (plan.baselines?.length ?? 0), 0),
      metrics: plans.reduce((sum, plan) => sum + (plan.metrics?.length ?? 0), 0),
      approved: plans.filter((plan) => plan.status === "approved" || plan.status === "completed").length,
    }),
    [plans]
  );

  async function recommendPlan() {
    setBusy("recommend");
    setError("");
    try {
      const plan = await postApi<any>(`/api/projects/${projectId}/experiment-plans/recommend`, {
        question: latestBrief?.title || project?.name || "Research investigation",
        brief_id: latestBrief?.id || "",
      });
      await postApi<any>(`/api/projects/${projectId}/experiment-plans`, {
        objective: plan.objective || plan.task || "Experiment plan",
        domain: plan.domain || "ai",
        task: plan.task || "classification",
        hypothesis_id: "",
      });
      await mutate();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create experiment plan");
    }
    setBusy("");
  }

  async function generateScript(planId: string) {
    setBusy(`script-${planId}`);
    setError("");
    try {
      const res = await postApi<{ generated_script?: string }>(
        `/api/projects/${projectId}/experiment-plans/${planId}/generate-script`,
        {}
      );
      setScripts((prev) => ({
        ...prev,
        [planId]: res.generated_script || "# No script was generated.",
      }));
      await mutate();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate script");
    }
    setBusy("");
  }

  if (!isLoaded) return <SidebarLayout><LoadingSpinner text="Loading experiment plans..." /></SidebarLayout>;
  if (!isSignedIn) return null;

  if (isLoading) return <SidebarLayout><LoadingSpinner text="Loading experiment plans..." /></SidebarLayout>;

  return (
    <SidebarLayout>
      <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <PageHeader
          eyebrow={`Projects / ${project?.name ?? "Workspace"}`}
          title="Experiment planner"
          description="Turn a grounded research brief into a reproducible experiment: hypothesis, datasets, baselines, metrics, ablations, validation and an executable starting script."
          actions={
            <>
              <Link href={`/projects/${projectId}/workspace`} className="btn btn-secondary">
                <ArrowLeft className="h-3.5 w-3.5" />
                Workspace
              </Link>
              <button
                type="button"
                className="btn btn-primary"
                disabled={busy === "recommend"}
                onClick={recommendPlan}
              >
                <Plus className="h-3.5 w-3.5" />
                {busy === "recommend" ? "Generating..." : "Generate plan"}
              </button>
            </>
          }
        >
          <div className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Plans", value: plans.length, detail: "experiment packs" },
              { label: "Datasets", value: totals.datasets, detail: "referenced" },
              { label: "Baselines", value: totals.baselines, detail: "comparisons" },
              { label: "Ready", value: totals.approved, detail: "approved or complete" },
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

        {error && <div className="mt-6"><ErrorBanner message={error} /></div>}

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="grid gap-5">
            {plans.length ? (
              plans.map((plan) => (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  busy={busy}
                  script={scripts[plan.id]}
                  onGenerateScript={() => generateScript(plan.id)}
                  projectId={projectId}
                />
              ))
            ) : (
              <Panel title="No experiment plans yet" meta="empty">
                <EmptyState
                  text="Generate a plan from your latest research brief. Synora will propose datasets, baselines, metrics, ablations and a validation strategy you can inspect and export."
                  action={
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={busy === "recommend"}
                      onClick={recommendPlan}
                    >
                      <FlaskConical className="h-3.5 w-3.5" />
                      {busy === "recommend" ? "Generating..." : "Generate experiment plan"}
                    </button>
                  }
                />
              </Panel>
            )}
          </div>

          <aside className="grid gap-6 self-start lg:sticky lg:top-6">
            <Panel title="Source brief" meta={latestBrief ? "available" : "none"}>
              {latestBrief ? (
                <div>
                  <p className="text-[12px] leading-relaxed text-ink2">{latestBrief.title}</p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[8px] uppercase tracking-[0.1em] text-ink3">
                    <span>{latestBrief.evidence_items?.length ?? 0} evidence</span>
                    <span>{latestBrief.paper_matrix?.length ?? 0} papers</span>
                  </div>
                  <Link
                    href={`/projects/${projectId}/workspace#overview`}
                    className="mt-3 inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-ink3 hover:text-accent"
                  >
                    Read brief
                    <ArrowUpRight className="h-2.5 w-2.5" />
                  </Link>
                </div>
              ) : (
                <div>
                  <p className="text-[11px] leading-relaxed text-ink3">
                    Run an investigation first so the planner has grounded evidence to design against.
                  </p>
                  <Link
                    href={`/projects/${projectId}/workspace#composer`}
                    className="btn btn-secondary mt-3 w-full !py-2 text-[11px]"
                  >
                    Start an investigation
                  </Link>
                </div>
              )}
            </Panel>

            <Panel title="Plan anatomy" meta="what you get">
              <dl className="grid gap-3">
                {[
                  ["Hypothesis", "A falsifiable statement derived from the brief."],
                  ["Datasets", "Candidate corpora with source and confidence."],
                  ["Baselines", "Comparison points and references."],
                  ["Metrics", "Primary measures and formulas."],
                  ["Ablations", "Variables to isolate."],
                  ["Validation", "Tests, intervals and correction."],
                ].map(([term, definition]) => (
                  <div key={term} className="border-t border-hairline-soft pt-2.5 first:border-t-0 first:pt-0">
                    <dt className="text-[11px] font-medium text-ink">{term}</dt>
                    <dd className="mt-0.5 text-[10px] leading-relaxed text-ink3">{definition}</dd>
                  </div>
                ))}
              </dl>
            </Panel>

            <Panel title="Readiness" meta="quality">
              <div className="grid gap-4">
                <ScoreMeter
                  label="Plans approved"
                  value={plans.length ? totals.approved / plans.length : 0}
                />
                <div className="flex items-start gap-2.5 border-t border-hairline-soft pt-3">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ok" />
                  <p className="text-[10px] leading-relaxed text-ink3">
                    Every plan keeps its source brief and evidence lineage. Generated scripts are a
                    starting point and should be reviewed before execution.
                  </p>
                </div>
                <div className="flex items-start gap-2.5 border-t border-hairline-soft pt-3">
                  <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                  <p className="text-[10px] leading-relaxed text-ink3">
                    Export a plan as Markdown to share the design with collaborators or an
                    execution environment.
                  </p>
                </div>
                <div className="flex items-start gap-2.5 border-t border-hairline-soft pt-3">
                  <Beaker className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet" />
                  <p className="text-[10px] leading-relaxed text-ink3">
                    Plans are stored per project, alongside the graph and evidence they reference.
                  </p>
                </div>
              </div>
            </Panel>
          </aside>
        </div>
      </div>
    </SidebarLayout>
  );
}
