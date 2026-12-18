"use client";

import { useState, useEffect } from "react";

type TextAnimatorProps = {
  /** Text to cycle through */
  words: string[];
  /** Delay between word changes in ms */
  delay?: number;
  /** Class name for the animated span */
  className?: string;
};

function TextAnimator({ words, delay = 3000, className }: TextAnimatorProps) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setCurrent((i) => (i + 1) % words.length);
    }, delay);

    return () => clearTimeout(timeout);
  }, [words, delay, current]);

  return (
    <span
      className={`font-mono text-[9px] uppercase tracking-[0.2em] text-ink3 transition-opacity duration-300 ${className}`}
      style={{ opacity: current === 0 ? 1 : 0 }}
    >
      {words[current]}
    </span>
  );
}

export default TextAnimator;