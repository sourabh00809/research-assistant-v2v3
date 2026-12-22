"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

/* Fixing-accessibility skill: aria-label, focus-visible */
const THEME_TOGGAR_LABEL = "Toggle theme";

/* Baseline-ui skill: accessible interactive elements */
const THEME_TRANSITION = "transition-colors 200ms ease";

/* Emil-design-eng skill: animation polish for theme switch */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="fixed top-4 right-4 z-50 h-9 w-9" />;

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className={`fixed top-4 right-4 z-50 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--text)] ${THEME_TRANSITION} shadow-sm transition-colors hover:bg-[var(--accent)]`}
      aria-label={THEME_TOGGAR_LABEL}
    >
      {theme === "dark" ? (
        <Sun className="h-4 w-4" />
      ) : (
        <Moon className="h-4 w-4" />
      )}
    </button>
  );
}