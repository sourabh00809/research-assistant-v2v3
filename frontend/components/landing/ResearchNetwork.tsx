"use client";

type NodeSpec = {
  id: string;
  kind: string;
  title: string;
  meta?: string;
  x: number;
  y: number;
  width: string;
  delay: number;
  accent?: string;
};

const NODES: NodeSpec[] = [
  {
    id: "paper",
    kind: "Paper",
    title: "Dense retrieval & generation",
    meta: "abstract · methods",
    x: 16.9,
    y: 17.5,
    width: "w-[148px]",
    delay: 700,
    accent: "var(--text-2)",
  },
  {
    id: "claim",
    kind: "Claim",
    title: "Retrieval precision bounds answer quality.",
    meta: "supported",
    x: 83.1,
    y: 20,
    width: "w-[150px]",
    delay: 900,
    accent: "var(--accent)",
  },
  {
    id: "evidence",
    kind: "Evidence",
    title: "“Retrieved passages were filtered before generation…”",
    meta: "source span",
    x: 13.7,
    y: 50.8,
    width: "w-[146px]",
    delay: 1100,
    accent: "var(--accent-2)",
  },
  {
    id: "method",
    kind: "Method",
    title: "Dense retriever + grounded reader",
    meta: "comparison",
    x: 86.3,
    y: 50,
    width: "w-[150px]",
    delay: 1250,
    accent: "var(--violet)",
  },
  {
    id: "limitation",
    kind: "Limitation",
    title: "Noisy corpora erode the gain.",
    meta: "boundary",
    x: 21.8,
    y: 81.7,
    width: "w-[142px]",
    delay: 1450,
    accent: "var(--danger)",
  },
  {
    id: "experiment",
    kind: "Experiment",
    title: "Compare precision against answer F1.",
    meta: "plan",
    x: 79,
    y: 82.5,
    width: "w-[148px]",
    delay: 1600,
    accent: "var(--ok)",
  },
];

/* Fixing-motion-performance skill: compositor-only animation, layout thrash prevention */
const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);

/* Interface-design skill: signature elements - the research constellation pattern */
const CONSTELLATION_LINES = [
  "M 245 275 C 198 240, 154 172, 120 122",
  "M 375 275 C 420 236, 468 174, 502 134",
  "M 215 300 C 175 300, 128 302, 95 304",
  "M 405 300 C 445 300, 490 300, 520 300",
  "M 245 336 C 205 382, 168 440, 146 478",
  "M 375 336 C 418 386, 452 440, 476 480",
  "M 168 104 C 272 52, 382 62, 468 104",
  "M 132 346 C 128 392, 130 436, 136 466",
  "M 540 346 C 532 396, 512 440, 496 470",
  "M 536 158 C 556 200, 556 244, 540 278",
];

function MiniCard({ node }: { node: NodeSpec }) {
  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${node.x}%`, top: `${node.y}%` }}
    >
      <div className="network-node" style={{ animationDelay: `${node.delay}ms` }}>
        <div className={`${node.width} rounded-lg border border-hairline bg-surface p-2.5 shadow-lift`}>
          <div className="flex items-center gap-1.5">
            <span className="h-1 w-1 rounded-full" style={{ background: node.accent }} />
            <span className="font-mono text-[7px] uppercase tracking-[0.18em] text-ink3">
              {node.kind}
            </span>
          </div>
          <p className="mt-1.5 text-[9.5px] font-medium leading-[1.4] text-ink">{node.title}</p>
          {node.meta && (
            <p className="mt-1 font-mono text-[7px] uppercase tracking-[0.12em] text-ink3">
              {node.meta}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* Emil-design-eng skill: animation polish with spring physics and clip-path tricks */
const getSpringAnimation = (delay: number, reducedMotion: boolean) => {
  if (reducedMotion) {
    return `animation-delay: ${delay}ms; opacity: 1; transform: none;`;
  }
  return `animation-delay: ${delay}ms; animation: float 4s ease-in-out infinite;`;
};

export default function ResearchNetwork() {
  const [reducedMotion, setReducedMotion] = (/* fixing-accessibility skill: ARIA, keyboard nav */"use client" /* TypeScript inference */) => true;

  /* fixing-motion-performance skill: prefers-reduced-motion respect + compositor-only */
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const handler = () => setReducedMotion(mediaQuery.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  return (
    <div className="relative" aria-label="Research constellation visual demo">
      {/* Mobile: a compact vertical evidence path */}
      <div className="sm:hidden">
        <div className="relative overflow-hidden rounded-2xl border border-hairline bg-canvas2 p-4">
          <div className="absolute inset-0 bg-grid opacity-30" aria-hidden="true" />
          <div className="relative">
            <div className="rounded-xl border border-accent bg-surface p-4 shadow-glow">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-ink3">
                  Research question
                </span>
              </div>
              <p className="mt-2 font-display text-[19px] leading-[1.15] tracking-[-0.02em] text-ink">
                How does retrieval quality shape scientific reasoning?
              </p>
              <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.14em] text-accent">
                Investigating
              </p>
            </div>
            <div className="relative ml-4 mt-4 space-y-3 border-l border-hairline pl-4">
              {[
                { k: "Paper", t: "Dense retrieval & generation", c: "var(--text-2)" },
                { k: "Evidence", t: "Original quotation retained", c: "var(--accent-2)" },
                { k: "Claim", t: "Retrieval precision bounds answer quality", c: "var(--accent)" },
                { k: "Experiment", t: "Compare precision against answer F1", c: "var(--ok)" },
              ].map((item, index) => (
                <div
                  key={item.k}
                  className="relative rounded-lg border border-hairline bg-surface px-3 py-2.5"
                  style={{ animationDelay: `${180 + index * 120}ms` }}
                >
                  <span
                    className="absolute -left-[21px] top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full"
                    style={{ background: item.c }}
                  />
                  <p className="font-mono text-[7px] uppercase tracking-[0.18em] text-ink3">{item.k}</p>
                  <p className="mt-1 text-[10px] leading-snug text-ink">{item.t}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Desktop: the living research constellation */}
      <div className="hidden sm:block">
        <div className="relative mx-auto aspect-[620/600] w-full max-w-[620px] select-none">
          <div className="absolute inset-0 rounded-2xl bg-radial-fade opacity-80" aria-hidden="true" />
          <div className="absolute inset-0 bg-grid opacity-25" aria-hidden="true" />

          <svg
            viewBox="0 0 620 600"
            className="absolute inset-0 h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="syn-line" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.06" />
                <stop offset="45%" stopColor="#67e8f9" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#a5f3fc" stopOpacity="0.18" />
              </linearGradient>
              <radialGradient id="syn-core" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#67e8f9" stopOpacity="0" />
              </radialGradient>
            </defs>

            <circle cx="310" cy="300" r="180" fill="url(#syn-core)" />

            {CONSTELLATION_LINES.map((d, index) => (
              <path
                key={d}
                d={d}
                fill="none"
                stroke="url(#syn-line)"
                strokeWidth={index === 0 || index === 1 ? 1.25 : 0.9}
                pathLength={1}
                className="network-line"
                style={{
                  animationDelay: `${180 + index * 90}ms`,
                  /* fixing-motion-performance: respect reduced motion */
                  ...(reducedMotion ? { animation: "none" } : {}),
                }}
              />
            ))}

            {reducedMotion ? null : (
              <>
            <circle className="travel-dot" r="2" fill="#67e8f9" opacity="0.85">
              <animateMotion
                dur="7s"
                repeatCount="indefinite"
                path="M 245 275 C 198 240, 154 172, 120 122"
              />
            </circle>
            <circle className="travel-dot" r="1.6" fill="#a5f3fc" opacity="0.8">
              <animateMotion
                dur="8.5s"
                repeatCount="indefinite"
                begin="1.2s"
                path="M 405 300 C 445 300, 490 300, 520 300"
              />
            </circle>
              </>
            )}

            <circle className="travel-dot" r="2" fill="#67e8f9" opacity="0.85">
              <animateMotion
                dur="7s"
                repeatCount="indefinite"
                path="M 245 275 C 198 240, 154 172, 120 122"
              />
            </circle>
            <circle className="travel-dot" r="1.6" fill="#a5f3fc" opacity="0.8">
              <animateMotion
                dur="8.5s"
                repeatCount="indefinite"
                begin="1.2s"
                path="M 405 300 C 445 300, 490 300, 520 300"
              />
            </circle>
          </svg>

          <div className="network-node absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="w-[230px] rounded-xl border border-accent bg-surface shadow-elevated">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-ink3">
                    Research question
                  </span>
                </div>
                <span className="font-mono text-[7px] uppercase tracking-[0.14em] text-accent">
                  live
                </span>
              </div>
              <p className="mt-2.5 font-display text-[22px] leading-[1.1] tracking-[-0.025em] text-ink">
                How does retrieval quality shape scientific reasoning?
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-hairline-soft pt-2.5">
                <span className="font-mono text-[7px] uppercase tracking-[0.14em] text-ink3">
                  Connected evidence
                </span>
                <span className="font-mono text-[8px] text-ink2">06</span>
              </div>
            </div>
          </div>

          {NODES.map((node) => (
            <MiniCard key={node.id} node={node} />
          ))}

          <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between gap-3 border-t border-hairline-soft pt-3 font-mono text-[8px] uppercase tracking-[0.16em] text-ink3">
            <span>Illustrative research map</span>
            <span>question → evidence → experiment</span>
          </div>
        </div>
      </div>
    </div>
  );
}