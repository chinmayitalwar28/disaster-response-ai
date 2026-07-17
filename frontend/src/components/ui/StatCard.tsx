import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "../../lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "brand" | "danger" | "warning" | "safe" | "slate";
  sublabel?: string;
}

const toneClasses: Record<string, string> = {
  brand: "bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400",
  danger: "bg-danger-50 text-danger-600 dark:bg-danger-900/30 dark:text-danger-400",
  warning: "bg-warning-50 text-warning-600 dark:bg-warning-900/20 dark:text-warning-400",
  safe: "bg-safe-50 text-safe-600 dark:bg-safe-900/30 dark:text-safe-400",
  slate: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

export function StatCard({ label, value, icon: Icon, tone = "brand", sublabel }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="card flex items-start gap-4"
    >
      <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-lg", toneClasses[tone])}>
        <Icon className="h-5.5 w-5.5" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-bold leading-tight text-slate-900 dark:text-white">{value}</p>
        <p className="truncate text-sm text-slate-500 dark:text-slate-400">{label}</p>
        {sublabel && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{sublabel}</p>}
      </div>
    </motion.div>
  );
}
