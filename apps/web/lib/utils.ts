import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatElapsed(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = Math.floor(totalSeconds % 60);
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
}

export function formatCost(v: number): string {
  return `$${v.toFixed(3)}`;
}

export function formatTokens(v: number): string {
  if (v >= 1000) return `${(v / 1000).toFixed(0)}K tokens`;
  return `${v} tokens`;
}
