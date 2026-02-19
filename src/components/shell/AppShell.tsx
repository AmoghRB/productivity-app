"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  ListChecks,
  CalendarDays,
  Settings,
  PanelLeft,
  KanbanSquare,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { QuickAdd } from "@/components/shell/QuickAdd";
import { useAppStore } from "@/store/useAppStore";

// Central navigation config used by desktop sidebar and mobile nav.
const navItems = [
  { href: "/", label: "Overview", icon: LayoutGrid },
  { href: "/kanban", label: "Kanban", icon: KanbanSquare },
  { href: "/todos", label: "Todos", icon: ListChecks },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: ReactNode }) {
  // Reads current route + sidebar UI state.
  const pathname = usePathname();
  const sidebarCollapsed = useAppStore((state) => state.ui.sidebarCollapsed);
  const toggleSidebar = useAppStore((state) => state.toggleSidebar);

  // 🔥 IMPORTANT - Understand this
  // Determines page heading from the current pathname.
  const pageTitle =
    navItems.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
    )?.label ?? "Overview";

  return (
    <div className="min-h-screen">
      <div
        className={cn(
          // Grid layout changes when sidebar is collapsed.
          "mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-6",
          sidebarCollapsed ? "md:grid-cols-[96px_1fr]" : "md:grid-cols-[260px_1fr]"
        )}
      >
        <aside
          className={cn(
            "app-shell card relative sticky top-6 hidden h-[calc(100vh-3rem)] flex-col rounded-3xl border p-4 md:flex",
            sidebarCollapsed ? "items-center px-3" : "px-4"
          )}
        >
          <div
            className={cn(
              "flex w-full items-center",
              sidebarCollapsed ? "justify-center" : "justify-between"
            )}
          >
            <div className={cn("flex items-center", sidebarCollapsed ? "" : "gap-3")}>
              {/* Brand mark */}
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent)] text-xl font-medium text-white">
                P
              </div>
              {!sidebarCollapsed && (
                <div>
                  <div className="text-lg font-semibold leading-none text-[var(--fg)]">Pulse Desk</div>
                  <div className="mt-1 text-sm text-[var(--muted)]">Workspace</div>
                </div>
              )}
            </div>
            <button
              onClick={toggleSidebar}
              className={cn(
                "rounded-lg p-2 text-[var(--muted)] transition hover:bg-black/5 hover:text-[var(--fg)]",
                sidebarCollapsed && "absolute right-3 top-5"
              )}
              aria-label="Toggle sidebar"
            >
              <PanelLeft size={18} />
            </button>
          </div>

          {/* Main desktop navigation */}
          <nav className={cn("mt-8 flex w-full flex-col text-sm", sidebarCollapsed ? "gap-2" : "gap-1")}>
            {navItems.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center rounded-xl py-2.5 transition",
                    sidebarCollapsed ? "justify-center px-0" : "gap-3 px-3",
                    active
                      ? "bg-[var(--accent-soft)] text-[var(--fg)]"
                      : "text-[var(--muted)] hover:bg-black/5 hover:text-[var(--fg)]"
                  )}
                >
                  <Icon size={19} />
                  {!sidebarCollapsed && <span className="text-base">{item.label}</span>}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto hidden md:block">
            {!sidebarCollapsed && (
              <div className="rounded-xl border border-[var(--border)] bg-white/70 p-3 text-xs text-[var(--muted)]">
                Local-first workspace
              </div>
            )}
          </div>
        </aside>

        <main className="space-y-6">
          {/* Page header + quick add action */}
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
                Productivity Suite
              </p>
              <h1 className="mt-1 text-3xl font-semibold tracking-tight md:text-4xl">
                {pageTitle}
              </h1>
            </div>
            <QuickAdd />
          </header>
          {/* Mobile-only compact nav */}
          <nav className="flex gap-2 overflow-x-auto md:hidden">
            {navItems.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "whitespace-nowrap rounded-full border border-[var(--border)] px-3 py-1 text-xs",
                    active
                      ? "bg-[var(--accent-soft)] text-[var(--fg)]"
                      : "text-[var(--muted)]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          {/* 🧪 TRY EDITING THIS: reorder `navItems` to change both desktop and mobile navigation order. */}
          {/* Nested route content */}
          {children}
        </main>
      </div>
    </div>
  );
}

// File summary:
// - Responsible for shared app layout, navigation, and page header chrome.
// - Deeply understand route-to-title mapping and responsive sidebar behavior.
