"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  LayoutTemplate,
  BookOpen,
  Database,
  Gauge,
  Settings,
  Sparkles,
  Plus,
  CircleDot,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/projects", label: "Research Projects", icon: FolderKanban },
  { href: "/templates", label: "Templates", icon: LayoutTemplate },
  { href: "/knowledge-base", label: "Knowledge Base", icon: BookOpen },
  { href: "/data-sources", label: "Data Sources", icon: Database },
  { href: "/evaluation-metrics", label: "Evaluation Metrics", icon: Gauge },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-border-subtle bg-surface md:flex print:hidden">
      <div className="flex items-center gap-2 px-5 py-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg accent-gradient-bg">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
        <div>
          <div className="text-sm font-semibold text-text-primary leading-tight">AI Research OS</div>
          <div className="text-[11px] text-text-muted leading-tight">Multi-Agent Intelligence Platform</div>
        </div>
      </div>

      <div className="px-3">
        <Link
          href="/research/new"
          className="flex items-center justify-center gap-2 rounded-lg accent-gradient-bg px-3 py-2 text-sm font-medium text-white shadow-sm transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          New Research
        </Link>
      </div>

      <nav className="mt-4 flex-1 space-y-0.5 px-3">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || pathname?.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-surface-2 text-text-primary"
                  : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mx-3 mb-2 rounded-lg border border-border-subtle bg-surface-2 p-3">
        <div className="text-[11px] uppercase tracking-wide text-text-muted">Active Project</div>
        <div className="mt-1 truncate text-sm text-text-primary">AI Coding Assistants</div>
        <div className="mt-1 text-[11px] text-text-muted">60% Complete</div>
      </div>

      <div className="flex items-center gap-2 border-t border-border-subtle px-5 py-4 text-xs text-text-secondary">
        <CircleDot className="h-3.5 w-3.5 text-status-completed" />
        System Status
        <span className="ml-auto text-text-muted">All Systems Operational</span>
      </div>
    </aside>
  );
}
