import { cn } from "../../lib/utils";
import { statusColors, formatLabel } from "../../lib/utils";

export function Badge({ value, className }: { value: string; className?: string }) {
  return (
    <span className={cn("badge", statusColors[value] ?? "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300", className)}>
      {formatLabel(value)}
    </span>
  );
}
