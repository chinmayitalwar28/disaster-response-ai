import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(...inputs);
}

export function timeAgo(dateString: string): string {
  const date = new Date(dateString);
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export const severityColors: Record<string, string> = {
  low: "bg-safe-100 text-safe-700 dark:bg-safe-900/40 dark:text-safe-300",
  medium: "bg-warning-100 text-warning-700 dark:bg-warning-900/30 dark:text-warning-300",
  high: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
  critical: "bg-danger-100 text-danger-700 dark:bg-danger-900/40 dark:text-danger-300",
};

export const statusColors: Record<string, string> = {
  pending: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  acknowledged: "bg-warning-100 text-warning-700 dark:bg-warning-900/30 dark:text-warning-300",
  dispatched: "bg-brand-100 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300",
  rescued: "bg-safe-100 text-safe-700 dark:bg-safe-900/40 dark:text-safe-300",
  closed: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
  active: "bg-danger-100 text-danger-700 dark:bg-danger-900/40 dark:text-danger-300",
  monitoring: "bg-warning-100 text-warning-700 dark:bg-warning-900/30 dark:text-warning-300",
  resolved: "bg-safe-100 text-safe-700 dark:bg-safe-900/40 dark:text-safe-300",
  missing: "bg-danger-100 text-danger-700 dark:bg-danger-900/40 dark:text-danger-300",
  found: "bg-safe-100 text-safe-700 dark:bg-safe-900/40 dark:text-safe-300",
  open: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  assigned: "bg-brand-100 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300",
  in_progress: "bg-warning-100 text-warning-700 dark:bg-warning-900/30 dark:text-warning-300",
  done: "bg-safe-100 text-safe-700 dark:bg-safe-900/40 dark:text-safe-300",
  pledged: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  collected: "bg-warning-100 text-warning-700 dark:bg-warning-900/30 dark:text-warning-300",
  in_transit: "bg-brand-100 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300",
  delivered: "bg-safe-100 text-safe-700 dark:bg-safe-900/40 dark:text-safe-300",
  available: "bg-safe-100 text-safe-700 dark:bg-safe-900/40 dark:text-safe-300",
  deployed: "bg-brand-100 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300",
  busy: "bg-warning-100 text-warning-700 dark:bg-warning-900/30 dark:text-warning-300",
  offline: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
};

export function formatLabel(value: string): string {
  return value
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function generateSessionId(): string {
  return `session_${Math.random().toString(36).slice(2)}_${Date.now()}`;
}
