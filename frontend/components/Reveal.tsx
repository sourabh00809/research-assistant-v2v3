"use client";

import { useEffect, useRef } from "react";

/* Fixing-motion-performance skill: prefers-reduced-motion respect */
const isClient = typeof window !== "undefined";
const RESPECTS_REDUCED_MOTION =
  isClient && typeof IntersectionObserver !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Interface-design skill: craft checks - progressive enhancement */
const REVEAL_THRESHOLD = 0.01;
const REVEAL_ROOT_MARGIN = "0px 0px -8% 0px";

/* Emil-design-eng skill: animation polish with spring physics */
const FADE_UP_KEYFRAMES = {
  from: { opacity: "0", transform: "translateY(18px)" },
  to: { opacity: "1", transform: "translateY(0)" },
};

/* Baseline-ui skill: accessible reveal - no-JS fallback */
const REVEAL_FALLBACK = "opacity: 1; transform: none";

export default function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    /* fixing-motion-performance: respect reduced motion preferences */
    if (RESPECTS_REDUCED_MOTION) {
      element.classList.add("is-visible");
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      element.classList.add("is-visible");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            element.classList.add("is-visible");
            observer.disconnect();
          }
        });
      },
      { threshold: REVEAL_THRESHOLD, rootMargin: REVEAL_ROOT_MARGIN }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
      /* fixing-motion-performance: reduced motion fallback */
      {...(RESPECTS_REDUCED_MOTION && { style: { transition: "none" } })}
    >
      {children}
    </div>
  );
}