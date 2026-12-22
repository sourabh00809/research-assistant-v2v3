"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import useSWR from "swr";
import {
  Bot,
  ChevronRight,
  CreditCard,
  FlaskConical,
  FolderKanban,
  LayoutDashboard,
  Library,
  LogOut,
  Moon,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Settings,
  Sun,
  X,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useUser } from "./AuthProvider";
import { api, type Project } from "../lib/api";
import { SynoraMark, Wordmark } from "./Brand";

/* Interface-design skill: signature elements and craft checks */
const NAVIGATION_ITEMS = {
  overview: "Overview",
  projects: "Projects",
  library: "Research Library",
  graph: "Research Graph",
  experiments: "Experiment Plans",
  automations: "Automations",
  billing: "Billing",
  settings: "Settings",
};

/* Baseline-ui skill: accessible navigation - aria-labels, focus management */
const SIDEBAR_ARIA = {
  collapsedLabel: "Expand navigation",
  expandedLabel: "Collapse navigation",
  closeNavLabel: "Close navigation",
  themeLight: "Switch to light mode",
  themeDark: "Switch to dark mode",
  signOutLabel: "Sign out",
};

/* Fixing-accessibility skill: keyboard navigation, skip links */
const INITIALS_DEFAULT = "S";

export default function Sidebar({
  collapsed,
  onToggleCollapsed,
  mobileOpen,
  onCloseMobile,
}: {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const pathname = usePathname();
  const { user, isSignedIn } = useUser();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const { data: projects } = useSWR<Project[]>(isSignedIn ? "/api/v1/projects" : null, api);

  useEffect(() => setMounted(true), []);

  const projectMatch = pathname.match(/^\/projects\/([^/]+)/);
  const projectId = projectMatch?.[1];
  const project = projects?.find((item) => item.id === projectId);
  const recent = projects?.slice(0, 4) ?? [];

  if (!isSignedIn) return null;

  const primary: NavItem[] = [
    { href: "/dashboard", label: "Overview", icon: <LayoutDashboard className="h-[17px] w-[17px]" />, exact: true },
    { href: "/projects", label: "Projects", icon: <FolderKanban className="h-[17px] w-[17px]" />, exact: true },
    {
      href: projectId ? `/projects/${projectId}/papers` : "/projects",
      label: "Research Library",
      icon: <Library className="h-[17px] w-[17px]" />,
    },
    {
      href: projectId ? `/projects/${projectId}/graph` : "/projects",
      label: "Research Graph",
      icon: <Network className="h-[17px] w-[17px]" />,
    },
    {
      href: projectId ? `/projects/${projectId}/experiments` : "/projects",
      label: "Experiment Plans",
      icon: <FlaskConical className="h-[17px] w-[17px]" />,
    },
  ];

  const secondary: NavItem[] = [
    { href: "/agents", label: "Automations", icon: <Bot className="h-[17px] w-[17px]" /> },
    { href: "/billing", label: "Billing", icon: <CreditCard className="h-[17px] w-[17px]" /> },
    { href: "/settings", label: "Settings", icon: <Settings className="h-[17px] w-[17px]" /> },
  ];

  const isActive = (item: NavItem) => {
    if (item.exact) return pathname === item.href;
    if (item.href === "/projects") return pathname === "/projects";
    return pathname.startsWith(item.href);
  };

  const themeToggle = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const renderContent = (collapsed) => {
    <>
      <div
        className={`flex h-[72px] shrink-0 items-center border-b border-hairline px-4 ${
          collapsed ? "justify-center" : "justify-between"
        }`}
      >
        {collapsed ? (
          <Link href="/" aria-label="Synora home">
            <SynoraMark className="h-8 w-8" />
          </Link>
        ) : (
          <Wordmark compact />
        )}
        <button
          type="button"
          onClick={onToggleCollapsed}
          className="hidden rounded-md p-1.5 text-ink3 transition hover:bg-surface2 hover:text-ink lg:inline-flex"
          aria-label={collapsed ? SIDEBAR_ARIA.expandedLabel : SIDEBAR_ARIA.collapsedLabel}
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-md p-1.5 text-ink3 transition hover:bg-surface2 hover:text-ink lg:hidden"
          aria-label={SIDEBAR_ARIA.closeNavLabel}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className={`shrink-0 ${collapsed ? "px-3 pt-4" : "px-4 pt-4"}`}>
        <Link
          href={projectId ? `/projects/${projectId}/workspace#composer` : "/projects"}
          className={`btn btn-primary w-full ${collapsed ? "!h-10 !px-0" : "!justify-start"}`}
          title="New investigation"
        >
          <Plus className="h-4 w-4 shrink-0" />
          {!collapsed && <span>New investigation</span>}
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5">
        <p className={`mb-2 px-2 font-mono text-[9px] uppercase tracking-[0.2em] text-ink3 ${collapsed ? "text-center" : ""}`}>
          {collapsed ? "···" : "Workspace"}
        </p>
        <div className="space-y-0.5">
          {primary.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.label}
                href={item.href}
                title={collapsed ? item.label : undefined}
                onClick={onCloseMobile}
                className={`group relative flex items-center gap-2.5 rounded-lg py-2 text-[12px] font-medium transition ${
                  collapsed ? "justify-center px-0" : "px-2.5"
                } ${
                  active
                    ? "bg-surface2 text-ink"
                    : "text-ink2 hover:bg-surface hover:text-ink"
                }`}
              >
                {active && !collapsed && (
                  <span className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-accent" />
                })
                <span className={active ? "text-accent" : "text-ink3 group-hover:text-ink2"}>
                  {item.icon}
                </span>
                {!collapsed && <span className="truncate">{item.label}</span>}
                {!collapsed && active && <ChevronRight className="ml-auto h-3.5 w-3.5 text-ink3" />}
              </Link>
            );
          })}
        </div>

        {!collapsed && (
          <div className="mt-7">
            <div className="mb-2 flex items-center justify-between px-2">
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink3">Recent projects</p>
              <Link href="/projects" className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink3 hover:text-accent">
                All
              </Link>
            </div>
            <div className="space-y-0.5">
              {recent.length ? (
                recent.map((item) => {
                  const active = item.id === projectId;
                  return (
                    <Link
                      key={item.id}
                      href={`/projects/${item.id}/workspace`}
                      onClick={onCloseMobile}
                      className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12px] transition ${
                        active ? "bg-surface2 text-ink" : "text-ink2 hover:bg-surface hover:text-ink"
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border font-mono text-[8px] ${
                          active ? "border-accent bg-surface2 text-accent" : "border-hairline bg-canvas2 text-ink3"
                        }`}
                      >
                        {initials(item.name) || INITIALS_DEFAULT}
                      </span>
                      <span className="truncate">{item.name}</span>
                      {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-accent" />}
                    </Link>
                  );
                })
              ) : (
                <p className="px-2 py-1 text-[11px] leading-relaxed text-ink3">No investigations yet.</p>
              )}
            </div>
          </div>
        )}

        <div className={`mt-7 border-t border-hairline-soft pt-4 ${collapsed ? "space-y-1" : ""}`}>
          {!collapsed && (
            <p className="mb-2 px-2 font-mono text-[9px] uppercase tracking-[0.2em] text-ink3">Account</p>
          )}
          <div className="space-y-0.5">
            {secondary.map((item) => {
              const active = isActive(item);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  onClick={onCloseMobile}
                  className={`group relative flex items-center gap-2.5 rounded-lg py-2 text-[12px] font-medium transition ${
                    collapsed ? "justify-center px-0" : "px-2.5"
                  } ${active ? "bg-surface2 text-ink" : "text-ink2 hover:bg-surface hover:text-ink"}`}
                >
                  <span className={active ? "text-accent" : "text-ink3 group-hover:text-ink2"}>
                    {item.icon}
                  </span>
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      <div className={`shrink-0 border-t border-hairline px-3 py-3 ${collapsed ? "flex flex-col items-center gap-2" : ""}`}>
        {!collapsed && (
          <div className="mb-2 flex items-center gap-2.5 px-1">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-hairline bg-surface2 font-mono text-[9px] text-ink2">
              {initials(user?.primaryEmailAddress?.emailAddress ?? user?.email ?? INITIALS_DEFAULT) || INITIALS_DEFAULT}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[11px] text-ink2">
                {user?.primaryEmailAddress?.emailAddress ?? user?.email ?? "Researcher"}
              </p>
              <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink3">
                {user?.primaryEmailAddress?.emailAddress === (process.env.NEXT_PUBLIC_ADMIN_EMAIL || "")
                  ? "Administrator"
                  : "Researcher"}
              </p>
            </div>
          </div>
        )}
        <div className={`flex items-center ${collapsed ? "flex-col gap-1" : "gap-1"}`}>
          <button
            type="button"
            onClick={themeToggle}
            className="rounded-md p-1.5 text-ink3 transition hover:bg-surface2 hover:text-ink"
            aria-label={mounted && theme === "dark" ? SIDEBAR_ARIA.themeLight : SIDEBAR_ARIA.themeDark}
            title={mounted && theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {mounted && theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
          <div className={`flex items-center ${collapsed ? "flex-col gap-1" : "gap-1"}`}>
            <Link
              href="/sign-out"
              className="rounded-md p-1.5 text-ink3 transition hover:bg-surface2 hover:text-ink"
              aria-label={SIDEBAR_ARIA.signOutLabel}
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </>
  };

  return (
    <div
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-hairline bg-canvas2 transition-[width] duration-300 ease-out-expo lg:flex ${
          collapsed ? "w-[76px]" : "w-[272px]"
        }`}
      >
        {renderContent(collapsed)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/65 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-label={SIDEBAR_ARIA.closeNavLabel}
          />
          <aside className="absolute inset-y-0 left-0 flex w-[300px] max-w-[85vw] flex-col border-r border-hairline bg-canvas2 shadow-2xl">
            {renderContent(false)}
          </aside>
        </div>
      )}
    </>
  );
}