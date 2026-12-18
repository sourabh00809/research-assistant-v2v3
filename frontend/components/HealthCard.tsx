"use client";

import type { AdminHealth } from "../lib/api";
import { labelize } from "./ui";

export default function HealthCard({
  expanded,
  health,
  name,
  onToggle,
}: {
  expanded: boolean;
  health?: AdminHealth;
  name: string;
  onToggle: () => void;
}) {
  const value = health?.[name] as Record<string, unknown> | undefined;
  const status = String(value?.status ?? value?.backend ?? "unknown");
  const healthy = /ok|ready|online|healthy|connected|local|sqlite/i.test(status);

  return (
    <article className="rounded-lg border border-hairline bg-canvas2">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left"
        onClick={onToggle}
        aria-expanded={expanded}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span
            className="h-1.5 w-1.5 shrink-0 rounded-full"
            style={{ background: healthy ? "var(--ok)" : "var(--warn)" }}
          />
          <span className="truncate text-[12px] font-medium text-ink">{labelize(name)}</span>
        </span>
        <span className="flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.12em] text-ink3">
          <span className="max-w-[110px] truncate">{status}</span>
          <span>{expanded ? "−" : "+"}</span>
        </span>
      </button>
      {expanded && (
        <pre className="mx-3 mb-3 max-h-40 overflow-auto rounded-md border border-hairline bg-canvas p-3 font-mono text-[10px] leading-relaxed text-ink2">
          {JSON.stringify(value ?? {}, null, 2)}
        </pre>
      )}
    </article>
  );
}
