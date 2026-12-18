import Link from "next/link";

export function SynoraMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="0.5" y="0.5" width="39" height="39" rx="9.5" stroke="var(--line)" />
      <path
        d="M11 11.5H29L11 28.5H29"
        stroke="var(--accent)"
        strokeWidth="1.15"
        strokeLinejoin="round"
        opacity="0.9"
      />
      <path d="M11 11.5L29 28.5" stroke="var(--accent)" strokeWidth="0.7" opacity="0.3" />
      <path d="M29 11.5L11 28.5" stroke="var(--accent)" strokeWidth="0.7" opacity="0.3" />
      <circle cx="11" cy="11.5" r="2.1" fill="var(--text)" />
      <circle cx="29" cy="11.5" r="2.1" fill="var(--text)" />
      <circle cx="11" cy="28.5" r="2.1" fill="var(--text)" />
      <circle cx="29" cy="28.5" r="2.1" fill="var(--text)" />
      <circle cx="20" cy="20" r="2.7" fill="var(--accent)" />
    </svg>
  );
}

export function Wordmark({
  href = "/",
  compact = false,
  tagline = false,
  className = "",
}: {
  href?: string;
  compact?: boolean;
  tagline?: boolean;
  className?: string;
}) {
  return (
    <Link href={href} className={`group inline-flex items-center gap-2.5 ${className}`} aria-label="Synora home">
      <SynoraMark className={compact ? "h-6 w-6" : "h-7 w-7"} />
      <span className="flex flex-col leading-none">
        <span
          className={`font-sans font-semibold uppercase tracking-[0.26em] text-ink ${
            compact ? "text-[11px]" : "text-[13px]"
          }`}
        >
          Synora
        </span>
        {tagline && (
          <span className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.2em] text-ink3">
            Research intelligence, connected.
          </span>
        )}
      </span>
    </Link>
  );
}
