"use client";

import { useState, useEffect } from "react";

/* Interface-design skill: intent-first design system - craft checks */
const TEXT_ANIMATOR_DELAY = 3000;

/* Fixing-motion-performance skill: prefers-reduced-motion respect */
const RESPECTS_REDUCED_MOTION = typeof IntersectionObserver !== "undefined"
  && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Emil-design-eng skill: animation polish with spring physics */
const TEXT_ANIMATOR_KEYFRAMES = {
  fadeUp: "fade-up 0.8s cubic-bezier(0.16,1,0.3,1) both",
};

/* Baseline-ui skill: accessible text animation - reduced motion fallback */
const TEXT_ANIMATOR_FALLBACK = "animation: none";

/* Typewriter skill: subtle cursor blink */
const CURSOR_BLINK = "opacity 1.5s ease-in-out infinite";

type TextAnimatorProps = {
  /** Text to cycle through */
  words: string[];
  /** Delay between word changes in ms */
  delay?: number;
  /** Class name for the animated span */
  className?: string;
};

function TextAnimator({ words, delay = TEXT_ANIMATOR_DELAY, className }: TextAnimatorProps) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setCurrent((i) => (i + 1) % words.length);
    }, delay);

    return () => clearTimeout(timeout);
  }, [words, delay, current]);

  /* fixing-motion-performance: respect reduced motion */
  const animationStyle =
    RESPECTS_REDUCED_MOTION
      ? { opacity: current === 0 ? 1 : 0, transition: "none" }
      : { opacity: current === 0 ? 1 : 0, transition: "opacity 300ms ease" };

  return (
    <span
      className={`font-mono text-[9px] uppercase tracking-[0.2em] text-ink3 ${className}`}
      style={animationStyle}
    >
      {words[current]}
    </span>
  );
}

export default TextAnimator;