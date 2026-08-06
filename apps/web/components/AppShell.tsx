"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { useAuthStore } from "@/lib/store/useAuthStore";

const PUBLIC_PATHS = new Set(["/login", "/register"]);

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const hydrated = useAuthStore((s) => s.hydrated);
  const user = useAuthStore((s) => s.user);
  const isPublicPath = PUBLIC_PATHS.has(pathname);

  useEffect(() => {
    if (!hydrated) return;
    if (!user && !isPublicPath) {
      router.replace("/login");
    } else if (user && isPublicPath) {
      router.replace("/dashboard");
    }
  }, [hydrated, user, isPublicPath, router]);

  if (isPublicPath) {
    return <>{children}</>;
  }

  if (!hydrated || !user) {
    return (
      <div className="flex min-h-screen flex-1 items-center justify-center">
        <div className="text-xs text-text-muted">Loading…</div>
      </div>
    );
  }

  return (
    <>
      <Sidebar />
      <div className="flex min-h-screen flex-1 flex-col overflow-x-hidden">{children}</div>
    </>
  );
}
