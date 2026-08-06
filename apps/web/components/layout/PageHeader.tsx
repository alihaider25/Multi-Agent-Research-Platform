"use client";

import { Bell } from "lucide-react";
import { UserMenu } from "@/components/layout/UserMenu";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}

export function PageHeader({ title, subtitle, children }: PageHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-border-subtle bg-surface/60 px-6 py-4 glass-panel">
      <div className="min-w-0">
        <h1 className="truncate text-base font-semibold text-text-primary">{title}</h1>
        {subtitle && <p className="mt-0.5 truncate text-xs text-text-secondary">{subtitle}</p>}
      </div>

      <div className="flex shrink-0 items-center gap-4">
        {children}
        <button
          type="button"
          className="relative flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary hover:bg-surface-hover hover:text-text-primary"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-status-error" />
        </button>

        <UserMenu />
      </div>
    </header>
  );
}
