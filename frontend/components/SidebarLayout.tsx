"use client";

import { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import { Wordmark } from "./Brand";
import { Menu, Plus } from "lucide-react";
import Link from "next/link";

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
    <div className="min-h-screen bg-canvas">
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
        <div className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-hairline bg-canvas2 px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="btn btn-secondary h-9 w-9 !p-0"
              aria-label="Open navigation"
            >
              <Menu className="h-4 w-4" />
            </button>
            <Wordmark compact />
          </div>
          <Link href="/projects" className="btn btn-primary h-9 !px-3 text-[11px]">
            <Plus className="h-3.5 w-3.5" />
            Investigate
          </Link>
        </div>

        <main className="min-h-screen">{children}</main>
      </div>
    </div>
  );
}
