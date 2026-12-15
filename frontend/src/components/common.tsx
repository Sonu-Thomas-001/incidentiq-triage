import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ChevronLeft, ChevronRight, Inbox, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { ApiError } from "@/lib/api";
import { api } from "@/lib/endpoints";
import { Status } from "@/lib/schemas";
import { Badge, Button, Card, Skeleton } from "./ui/primitives";

const STATUS_TONE: Record<string, "slate" | "sky" | "amber" | "violet" | "green" | "rose"> = {
  NEW: "slate",
  TRIAGE_PENDING: "sky",
  NEEDS_REVIEW: "amber",
  ASSIGNED: "violet",
  ACCEPTED: "green",
  REASSIGNED: "rose",
};

export function StatusChip({ status }: { status: Status | string }) {
  return <Badge tone={STATUS_TONE[status] ?? "slate"}>{status.replaceAll("_", " ")}</Badge>;
}

export function PriorityChip({ priority }: { priority?: string | null }) {
  if (!priority) return <span className="text-slate-400">—</span>;
  const tone = priority === "P1" ? "rose" : priority === "P2" ? "amber" : priority === "P3" ? "sky" : "slate";
  return <Badge tone={tone}>{priority}</Badge>;
}

export function SyntheticBadge() {
  return (
    <Badge tone="violet" title="Synthetic demo data, not a real incident">
      Synthetic demo
    </Badge>
  );
}

export function PageHeader({ title, subtitle, actions, eyebrow = "INCIDENTIQ / OPERATIONS" }: { title: string; subtitle?: string; actions?: ReactNode; eyebrow?: string }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#82918c]">{eyebrow}</p>
        <h1 className="text-2xl font-semibold tracking-[-0.04em] text-[#172321] sm:text-[30px]">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[#74817d]">{subtitle}</p>}
      </div>
      {actions && <div className="shrink-0">{actions}</div>}
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-[#d8e2de] bg-[#fbfcfb] px-6 py-12 text-center">
      <span className="mb-1 grid h-12 w-12 place-items-center rounded-2xl bg-[#e8f5ef] text-[#38836d]">
        <Inbox className="h-5 w-5" aria-hidden />
      </span>
      <p className="text-sm font-semibold text-[#33423e]">{title}</p>
      {hint && <p className="max-w-md text-xs leading-5 text-[#84918d]">{hint}</p>}
    </div>
  );
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === "STALE_VERSION") return "This incident changed since you loaded it. Refresh and try again.";
    return error.message;
  }
  return error instanceof Error ? error.message : "Something went wrong.";
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-2xl border border-rose-200/80 bg-rose-50 p-4 text-sm text-rose-800">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <div className="flex-1">
        <p className="font-medium">Could not load data</p>
        <p className="mt-1 text-xs leading-5">{errorMessage(error)}</p>
      </div>
      {onRetry && (
        <Button size="sm" variant="outline" onClick={onRetry}>
          <RefreshCw className="h-3 w-3" /> Retry
        </Button>
      )}
    </div>
  );
}

export function UnavailableNote({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
      <strong>Unavailable:</strong> {children}
    </div>
  );
}

export function CardSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <Card className="space-y-3 p-5" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-4 w-1/3" />
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-8 w-full" />
      ))}
    </Card>
  );
}


export function Pagination({
  page,
  pageSize,
  total,
  onPage,
}: {
  page: number;
  pageSize: number;
  total: number;
  onPage: (p: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div className="flex items-center justify-between gap-2 px-1 pt-4 text-xs text-[#7a8884]">
      <span>
        {total} result{total === 1 ? "" : "s"} · page {page} of {pages}
      </span>
      <div className="flex gap-1">
        <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page">
          <ChevronLeft className="h-3.5 w-3.5" />
        </Button>
        <Button size="sm" variant="outline" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Next page">
          <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}


export function useTeams() {
  const q = useQuery({ queryKey: ["teams"], queryFn: api.teams, staleTime: 5 * 60_000 });
  const byId = new Map((q.data ?? []).map((t) => [t.id, t.name]));
  return { ...q, teams: q.data ?? [], teamName: (id?: string | null) => (id ? (byId.get(id) ?? id.slice(0, 8)) : "—") };
}
