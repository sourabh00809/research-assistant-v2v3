"use client";

import Sidebar from "./Sidebar";

export default function SidebarLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[hsl(var(--background))]">
      <Sidebar />
      <main className="flex-1 overflow-auto bg-[hsl(var(--background))]">{children}</main>
    </div>
  );
}
