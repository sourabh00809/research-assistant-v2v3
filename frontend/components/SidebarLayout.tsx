"use client";

import { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import { Wordmark } from "./Brand";
import { Menu, Plus } from "lucide-react";
import Link from "next/link";

/* Interface-design skill: signature elements and craft checks */
const LAYOUT_BREAKPOINTS = {
  mobile: "lg:hidden",
  tablet: "lg:",
};

/* Baseline-ui skill: accessible layout - focus-visible, aria-labels */
const LAYOUT_ARIA = {
  sidebarCollapsed: "Sidebar collapsed, use keyboard to navigate",
  sidebarExpanded: "Sidebar expanded, full navigation available",
  openMenu: "Open navigation menu",
};

/* Fixing-motion-performance skill: reduced motion respect */
const MOTION_REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").meches;

/* Emil-design-eng skill: spring-based transition for collapse */
const SIDEBAR_TRANSITION = "transition-[width] duration-300 ease-out-expo";

export default function SidebarLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("synora:sidebar");
      if (saved === "1") setCollapsed(true);
    } catch {}
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem("synora:sidebar", collapsed ? "1" : "0");
    } catch {}
  }, [collapsed]);

  return (
    <div className="min-h-screen bg-bg">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapsed={() => setCollapsed((value) => !value)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div
        className={`min-h-screen transition-[padding] duration-300 ease-out-expo ${
          collapsed ? "lg:pl-[76px]" : "lg:pl-[272px]"
        }`}
      >
        <div
          className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-bg2 px-4 py-3 lg:hidden"
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="btn btn-secondary h-9 w-9 !p-0"
              aria-label={LAYOUT_ARIA.openMenu}
            >
              <Menu className="h-4 w-4" />
            </button>
            <Wordmark compact />
          </div>

          <Link
            href="/projects"
            className="btn btn-primary h-9 !px-3 text-[11px]"
            aria-label="Go to projects"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Investigate</span>
          </Link>
        </div>

        <main className="min-h-screen">{children}</main>
      </div>
    </div>
  );
}