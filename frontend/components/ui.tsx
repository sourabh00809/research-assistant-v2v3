"use client";

export function StatusBadge({ value }: { value: string }) {
  return <span className="rounded-full bg-[var(--vermillion)] px-2 py-1 font-mono text-[10px] font-bold tracking-widest uppercase text-white">{value || "unknown"}</span>;
}

export function MetricCard({ title, value, detail }: { title: string; value: number | string; detail: string }) {
  return (
    <div className="rounded-[14px] border border-[hsl(var(--border))] bg-white p-4 dark:bg-[#141818]">
      <p className="font-mono text-[10px] tracking-[0.14em] uppercase opacity-50">{title}</p>
      <strong className="mt-2 block font-display text-[28px] font-bold leading-none tracking-[-0.02em]">{value}</strong>
      <p className="mt-1 font-mono text-[11px] opacity-50">{detail}</p>
    </div>
  );
}

export function EmptyState({ text }: { text: string }) {
  return <p className="rounded-[12px] border border-dashed border-[hsl(var(--border))] bg-[hsl(var(--muted))]/40 p-4 font-mono text-[13px] opacity-60">{text}</p>;
}

export function Panel({ children, title, meta, className = "" }: { children: React.ReactNode; title: string; meta?: string; className?: string }) {
  return (
    <section className={`rounded-[14px] border border-[hsl(var(--border))] bg-white p-5 dark:bg-[#141818] ${className}`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-[18px] font-bold tracking-[-0.02em]">{title}</h2>
        {meta && <span className="rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--muted))]/50 px-3 py-1 font-mono text-[10px] tracking-widest uppercase opacity-60">{meta}</span>}
      </div>
      {children}
    </section>
  );
}

export function LoadingSpinner({ text = "Loading..." }: { text?: string }) {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[hsl(var(--border))] border-t-[var(--vermillion)]" />
      <p className="ml-3 font-mono text-xs opacity-50">{text}</p>
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-[hsl(var(--muted))] ${className}`} />;
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="rounded-[12px] border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/30">
      <p className="text-sm font-semibold text-red-800 dark:text-red-300">{message}</p>
    </div>
  );
}

export function labelize(value: string) {
  return value.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
}
