import { AlertTriangle, CheckCircle2, Clock, ListChecks, Loader, type LucideIcon } from "lucide-react";
import { cn } from "@/shared/lib/utils";

const STATS: { key: "total" | "pending" | "onGoing" | "done" | "issue"; label: string; icon: LucideIcon; className: string }[] = [
  { key: "total", label: "Total", icon: ListChecks, className: "bg-secondary text-secondary-foreground" },
  { key: "pending", label: "Pending", icon: Clock, className: "bg-[#FBBC04]/15 text-[#a37800]" },
  { key: "onGoing", label: "On going", icon: Loader, className: "bg-blue-ui/10 text-blue-ui" },
  { key: "done", label: "Done", icon: CheckCircle2, className: "bg-soft-green-ui text-green-ui" },
  { key: "issue", label: "Issue", icon: AlertTriangle, className: "bg-soft-red-ui text-red-ui" },
];

/** Material counts by status. */
export const CountMaterialComponent = ({ data }) => (
  <ul aria-label="Materials by status" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
    {STATS.map(({ key, label, icon: Icon, className }) => (
      <li key={key} className="flex items-center gap-3 rounded-2xl border bg-white p-3">
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", className)}>
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs text-muted-foreground lg:text-sm">{label}</p>
          <p className="text-lg font-bold tabular-nums">{data?.[key] ?? 0}</p>
        </div>
      </li>
    ))}
  </ul>
);
