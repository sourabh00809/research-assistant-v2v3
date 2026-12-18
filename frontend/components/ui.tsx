"use client";

import type { ReactNode } from "react";

const TONES: Record<string, { color: string; bg: string; border: string }> = {
  claim: { color: "var(--accent)", bg: "color-mix(in srgb, var(--accent) 11%, transparent)", border: "color-mix(in srgb, var(--accent) 26%, transparent)" },
  method: { color: "var(--accent-2)", bg: "color-mix(in srgb, var(--accent-2) 11%, transparent)", border: "color-mix(in srgb, var(--accent-2) 26%, transparent)" },
  dataset: { color: "var(--violet)", bg: "color-mix(in srgb, var(--violet) 11%, transparent)", border: "color-mix(in srgb, var(--violet) 26%, transparent)" },
  metric: { color: "var(--ok)", bg: "color-mix(in srgb, var(--ok) 11%, transparent)", border: "color-mix(in srgb, var(--ok) 24%, transparent)" },
  baseline: { color: "var(--warn)", bg: "color-mix(in srgb, var(--warn) 10%, transparent)", border: "color-mix(in srgb, var(--warn) 24%, transparent)" },
  limitation: { color: "var(--danger)", bg: "color-mix(in srgb, var(--danger) 10%, transparent)", border: "color-mix(in srgb, var(--danger) 24%, transparent)" },
  future_work: { color: "var(--text-2)", bg: "color-mix(in srgb, var(--text-2) 8%, transparent)", border: "color-mix(in srgb, var(--text-2) 18%, transparent)" },
  assumption: { color: "var(--text-2)", bg: "color-mix(in srgb, var(--text-2) 8%, transparent)", border: "color-mix(in srgb, var(--text-2) 18%, transparent)" },
  evidence: { color: "var(--accent)", bg: "color-mix(in srgb, var(--accent) 10%, transparent)", border: "color-mix(in srgb, var(--accent) 22%, transparent)" },
  hypothesis: { color: "var(--violet)", bg: "color-mix(in srgb, var(--violet) 10%, transparent)", border: "color-mix(in srgb, var(--violet) 24%, transparent)" },
  experiment_plan: { color: "var(--ok)", bg: "color-mix(in srgb, var(--ok) 10%, transparent)", border: "color-mix(in srgb, var(--ok) 24%, transparent)" },
  plan: { color: "var(--ok)", bg: "color-mix(in srgb, var(--ok) 10%, transparent)", border: "color-mix(in srgb, var(--ok) 24%, transparent)" },
  question: { color: "var(--accent-2)", bg: "color-mix(in srgb, var(--accent-2) 10%, transparent)", border: "color-mix(in srgb, var(--accent-2) 24%, transparent)" },
  brief: { color: "var(--accent)", bg: "color-mix(in srgb, var(--accent) 10%, transparent)", border: "color-mix(in srgb, var(--accent) 24%, transparent)" },
  source: { color: "var(--text-2)", bg: "color-mix(in srgb, var(--text-2) 8%, transparent)", border: "color-mix(in srgb, var(--text-2) 18%, transparent)" },
  paper: { color: "var(--text-2)", bg: "color-mix(in srgb, var(--text-2) 8%, transparent)", border: "color-mix(in srgb, var(--text-2) 18%, transparent)" },
  memory: { color: "var(--violet)", bg: "color-mix(in srgb, var(--violet) 10%, transparent)", border: "color-mix(in srgb, var(--violet) 24%, transparent)" },
  gap: { color: "var(--danger)", bg: "color-mix(in srgb, var(--danger) 9%, transparent)", border: "color-mix(in srgb, var(--danger) 22%, transparent)" },
  quality_report: { color: "var(--text-2)", bg: "color-mix(in srgb, var(--text-2) 8%, transparent)", border: "color-mix(in srgb, var(--text-2) 18%, transparent)" },
  completed: { color: "var(--ok)", bg: "color-mix(in srgb, var(--ok) 10%, transparent)", border: "color-mix(in srgb, var(--ok) 24%, transparent)" },
  approved: { color: "var(--ok)", bg: "color-mix(in srgb, var(--ok) 10%, transparent)", border: "color-mix(in srgb, var(--ok) 24%, transparent)" },
  ready: { color: "var(--ok)", bg: "color-mix(in srgb, var(--ok) 10%, transparent)", border: "color-mix(in srgb, var(--ok) 24%, transparent)" },
  running: { color: "var(--warn)", bg: "color-mix(in srgb, var(--warn) 10%, transparent)", border: "color-mix(in srgb, var(--warn) 24%, transparent)" },
  pending: { color: "var(--warn)", bg: "color-mix(in srgb, var(--warn) 10%, transparent)", border: "color-mix(in srgb, var(--warn) 24%, transparent)" },
  queued: { color: "var(--warn)", bg: "color-mix(in srgb, var(--warn) 10%, transparent)", border: "color-mix(in srgb, var(--warn) 24%, transparent)" },
  failed: { color: "var(--danger)", bg: "color-mix(in srgb, var(--danger) 10%, transparent)", border: "color-mix(in srgb, var(--danger) 24%, transparent)" },
};

export function StatusBadge({ value, className = "" }: { value: string; className?: string }) {
  const key = (value || "unknown").toLowerCase().replace(/\s+/g, "_");
  const tone = TONES[key] ?? {
    color: "var(--text-2)",
    bg: "color-mix(in srgb, var(--text-2) 8%, transparent)",
    border: "color-mix(in srgb, var(--text-2) 18%, transparent)",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-[3px] font-mono text-[9px] font-medium uppercase tracking-[0.14em] ${className}`}
      style={{ color: tone.color, background: tone.bg, borderColor: tone.border }}
    >
      <span className="h-1 w-1 rounded-full" style={{ background: tone.color }} />
      {value ? value.replace(/_/g, " ") : "unknown"}
    </span>
  );
}

export function MetricCard({
  title,
  value,
  detail,
  accent = false,
}: {
  title: string;
  value: number | string;
  detail: string;
  accent?: boolean;
}) {
  return (
    <div className="border-t border-hairline pt-4">
      <p className="kicker">{title}</p>
      <div className="mt-2 flex items-end gap-2.5">
        <strong
          className={`font-display text-[36px] leading-[0.9] tracking-tightest ${
            accent ? "text-accent" : "text-ink"
          }`}
        >
          {value}
        </strong>
        <span className="pb-0.5 text-[11px] leading-tight text-ink3">{detail}</span>
      </div>
    </div>
  );
}

export function StatStrip({
  items,
  className = "",
}: {
  items: { label: string; value: number | string; detail?: string }[];
  className?: string;
}) {
  return (
    <div className={`grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 lg:grid-cols-5 ${className}`}>
      {items.map((item) => (
        <div key={item.label} className="border-t border-hairline pt-4">
          <p className="kicker">{item.label}</p>
          <p className="mt-2 font-display text-[34px] leading-none tracking-tightest text-ink">{item.value}</p>
          {item.detail && <p className="mt-1.5 text-[11px] text-ink3">{item.detail}</p>}
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ text, action }: { text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-hairline bg-canvas2 px-6 py-10 text-center">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-surface">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
      </div>
      <p className="max-w-[46ch] text-[13px] leading-relaxed text-ink2">{text}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Panel({
  children,
  title,
  meta,
  className = "",
  actions,
  id,
}: {
  children: ReactNode;
  title?: ReactNode;
  meta?: ReactNode;
  className?: string;
  actions?: ReactNode;
  id?: string;
}) {
  return (
    <section id={id} className={`panel ${className}`}>
      {(title || meta || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline-soft px-5 py-4">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
            {title && (
              <h2 className="font-display text-[21px] leading-tight tracking-[-0.02em] text-ink">{title}</h2>
            )}
            {meta && <span className="kicker">{meta}</span>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="border-b border-hairline pb-7">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div className="min-w-0">
          {eyebrow && <p className="kicker mb-3">{eyebrow}</p>}
          <h1 className="font-display text-[34px] leading-[0.98] tracking-[-0.04em] text-ink sm:text-[42px]">
            {title}
          </h1>
          {description && (
            <p className="mt-3 max-w-[64ch] text-[13px] leading-relaxed text-ink2">{description}</p>
          )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </header>
  );
}

export function SectionHeading({
  index,
  title,
  meta,
  className = "",
}: {
  index?: string;
  title: ReactNode;
  meta?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mb-4 flex flex-wrap items-baseline justify-between gap-2 ${className}`}>
      <div className="flex items-baseline gap-3">
        {index && <span className="font-mono text-[10px] tracking-[0.16em] text-accent">{index}</span>}
        <h2 className="font-display text-[24px] leading-tight tracking-[-0.025em] text-ink">{title}</h2>
      </div>
      {meta && <span className="kicker">{meta}</span>}
    </div>
  );
}

export function ScoreMeter({
  label,
  value,
  max = 1,
  tone = "var(--accent)",
}: {
  label: string;
  value: number | null | undefined;
  max?: number;
  tone?: string;
}) {
  const pct = value == null ? 0 : Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="kicker">{label}</span>
        <span className="font-mono text-[10px] tabular text-ink2">
          {value == null ? "—" : max === 1 ? value.toFixed(2) : Math.round(value)}
        </span>
      </div>
      <div className="mt-2 h-[3px] overflow-hidden rounded-full bg-hairline">
        <div
          className="h-full rounded-full transition-[width] duration-700"
          style={{ width: `${pct}%`, background: tone }}
        />
      </div>
    </div>
  );
}

export function LoadingSpinner({ text = "Loading..." }: { text?: string }) {
  return (
    <div className="flex min-h-[240px] items-center justify-center gap-3">
      <span className="relative flex h-7 w-7 items-center justify-center">
        <span className="absolute inset-0 animate-spin rounded-full border border-hairline border-t-accent" />
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
      </span>
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink3">{text}</p>
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-md bg-surface2 ${className}`}>
      <span className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/[0.04] to-transparent" />
    </div>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <div
      className="rounded-xl border px-4 py-3"
      style={{
        borderColor: "color-mix(in srgb, var(--danger) 32%, transparent)",
        background: "color-mix(in srgb, var(--danger) 8%, transparent)",
      }}
    >
      <p className="text-[13px] font-medium text-danger">{message}</p>
    </div>
  );
}

export function NoticeBanner({ message, tone = "ok" }: { message: string; tone?: "ok" | "warn" }) {
  const color = tone === "ok" ? "var(--ok)" : "var(--warn)";
  return (
    <div
      className="rounded-xl border px-4 py-3"
      style={{
        borderColor: `color-mix(in srgb, ${color} 28%, transparent)`,
        background: `color-mix(in srgb, ${color} 8%, transparent)`,
      }}
    >
      <p className="text-[13px] font-medium" style={{ color }}>
        {message}
      </p>
    </div>
  );
}

export function labelize(value: string) {
  return value.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
}
