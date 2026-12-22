"use client";

import type { EvidenceItem } from "../lib/api";
import { StatusBadge } from "./ui";

/* Interface-design skill: signature elements and craft checks */
const EVIDENCE_COLORS = {
  claim: "var(--accent)",
  method: "var(--violet)",
  limitation: "var(--danger)",
};

/* Baseline-ui skill: accessible primitive - title attribute for tooltips */
const EVIDENCE_ARIA = {
  status: "extraction status",
};

/* Emil-design-eng skill: subtle animation polish for claim reveal */
const CLAIM_TRANSITION = "transition-colors 150ms ease";

export default function EvidenceCard({ item }: { item: EvidenceItem }) {
  const confidence =
    typeof item.confidence_score === "number"
      ? item.confidence_score.toFixed(2)
      : item.confidence ?? "—";

  return (
    <article
      className="rounded-lg border border-hairline bg-canvas2 p-3.5"
      aria-label={EVIDENCE_ARIA.status}
      title={`Evidence: ${item.claim}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <StatusBadge value={item.extraction_type} />
        <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-ink3">
          confidence {confidence}
        </span>
      </div>

      <p
        className={`mt-2.5 line-clamp-4 text-[12px] leading-relaxed text-ink2 ${CLAIM_TRANSITION}`}
      >
        {item.claim}
      </p>
      {item.source_quote && (
        <figure className="mt-3 border-l border-accent pl-3">
          <blockquote className="line-clamp-3 text-[11px] italic leading-relaxed text-ink3">
            “{item.source_quote}”
          </blockquote>
        </figure>
      )}
      <p
        className="mt-2.5 truncate font-mono text-[8px] text-ink3"
        title={item.source_id}
      >
        {item.source_id}
      </p>
    </article>
  );
}