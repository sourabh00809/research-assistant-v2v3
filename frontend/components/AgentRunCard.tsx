"use client";

import { Check, ClipboardList, ShieldCheck } from "lucide-react";
import type { AgentRun } from "../lib/api";
import { StatusBadge } from "./ui";

/* Interface-design skill: signature elements and craft checks */
const RUN_STATUS_LABELS = {
  completed: "completed",
  failed: "failed",
  running: "running",
  queued: "queued",
};

/* Baseline-ui skill: accessible interactive elements */
const ACTION_ARIA_LABELS = {
  audit: "audit run",
  approve: "approve run",
};

/* Emil-design-eng skill: animation polish for state transitions */
const STATUS_COLORS = {
  completed: "var(--ok)",
  failed: "var(--danger)",
  running: "var(--warn)",
  queued: "var(--ink3)",
};

export default function AgentRunCard({
  busyAction,
  onApprove,
  onAudit,
  run,
}: {
  busyAction: string;
  onApprove: () => void;
  onAudit: () => void;
  run: AgentRun;
}) {
  const pending = run.decisions?.some((decision) => decision.requires_approval && !decision.approved);
  const steps = run.steps ?? [];

  return (
    <article
      className="rounded-lg border border-hairline bg-canvas2 p-3.5"
      aria-label={`Research run ${run.id}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <StatusBadge value={run.status} aria-label={RUN_STATUS_LABELS[run.status]} />
        <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-ink3">
          {run.decisions?.length ?? 0} decisions · {steps.length} steps
        </span>
      </div>

      <p className="mt-2.5 text-[12px] font-medium text-ink">
        {run.current_step || "queued"}
      </p>

      {steps.length ? (
        <ol className="mt-2.5 grid gap-1">
          {steps.slice(0, 4).map((step, index) => (
            <li
              key={`${step.name}-${index}`}
              className="flex items-center gap-2 text-[10px] text-ink3"
            >
              <span
                className={`h-1 w-1 shrink-0 rounded-full ${step.status === "completed" ? "bg-ok" : step.status === "failed" ? "bg-danger" : "bg-ink3"}`}
                aria-hidden="true"
              />
              <span className="truncate">{step.name}</span>
              <span className="ml-auto font-mono text-[8px] uppercase tracking-[0.1em]">
                {step.status}
              </span>
            </li>
          ))}
        </ol>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-hairline-soft pt-2.5">
        <button
          type="button"
          onClick={onAudit}
          className="inline-flex items-center gap-1.5 rounded-md border border-hairline bg-surface px-2 py-1.5 text-[10px] font-medium text-ink2 transition hover:border-ink3 hover:text-ink"
          aria-label={ACTION_ARIA_LABELS.audit}
        >
          <ClipboardList className="h-3 w-3" />
          {busyAction === `audit-${run.id}` ? "Loading..." : "Audit"}
        </button>
        {pending && (
          <button
            type="button"
            disabled={busyAction === `approve-${run.id}`}
            onClick={onApprove}
            className="inline-flex items-center gap-1.5 rounded-md border border-ok px-2 py-1.5 text-[10px] font-medium text-ok transition hover:bg-ok hover:text-canvas disabled:opacity-50"
            aria-label={ACTION_ARIA_LABELS.approve}
          >
            {busyAction === `approve-${run.id}` ? (
              "Approving..."
            ) : (
              <>
                <Check className="h-3 w-3" />
                Approve
              </>
            )}
          </button>
        )}
        {pending && (
          <span className="ml-auto inline-flex items-center gap-1 font-mono text-[8px] uppercase tracking-[0.1em] text-warn">
            <ShieldCheck className="h-2.5 w-2.5" />
            approval required
          </span>
        )}
      </div>
    </article>
  );
}