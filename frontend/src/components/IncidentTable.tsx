import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { EmptyState, PriorityChip, StatusChip, SyntheticBadge, useTeams } from "@/components/common";
import type { Incident } from "@/lib/schemas";
import { formatDate } from "@/lib/utils";

export function IncidentTable({
  items,
  teamByIncident,
  actions,
  emptyHint,
}: {
  items: Incident[];
  teamByIncident?: Record<string, string>;
  actions?: (i: Incident) => ReactNode;
  emptyHint?: string;
}) {
  const { teamName } = useTeams();
  if (items.length === 0) return <EmptyState title="No incidents match" hint={emptyHint} />;
  return (
    <div className="overflow-x-auto rounded-2xl border border-[#e1e9e5] bg-white shadow-[0_2px_8px_rgba(24,43,39,0.035)]">
      <table className="w-full min-w-[760px] text-left text-sm">
        <caption className="sr-only">Incidents</caption>
        <thead className="text-[9px] uppercase tracking-[0.13em]">
          <tr>
            <th scope="col" className="px-4 py-3.5">Incident</th>
            <th scope="col" className="px-4 py-3.5">Status</th>
            <th scope="col" className="px-4 py-3.5">Category</th>
            <th scope="col" className="px-4 py-3.5">Priority</th>
            <th scope="col" className="px-4 py-3.5">Source</th>
            {teamByIncident && <th scope="col" className="px-4 py-3.5">Team</th>}
            <th scope="col" className="px-4 py-3.5">Created</th>
            {actions && <th scope="col" className="px-4 py-3.5"><span className="sr-only">Actions</span></th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#edf1ef]">
          {items.map((i) => (
            <tr key={i.id} className="transition-colors hover:bg-[#f8fbf9]">
              <td className="max-w-sm px-4 py-3.5">
                <Link to={`/incidents/${i.id}`} className="line-clamp-1 font-semibold text-[#2c3b37] hover:text-[#21805f]">
                  {i.title}
                </Link>
                <p className="mt-1 font-mono text-[10px] text-[#9ba7a3]">ID · {i.id.slice(0, 8)}</p>
              </td>
              <td className="px-4 py-3.5"><StatusChip status={i.status} /></td>
              <td className="px-4 py-3.5 text-xs font-medium text-[#687671]">{i.approved_category ?? "—"}</td>
              <td className="px-4 py-3.5"><PriorityChip priority={i.approved_priority} /></td>
              <td className="px-4 py-3.5">{i.is_synthetic ? <SyntheticBadge /> : <span className="inline-flex items-center gap-1.5 text-[11px] text-[#74817d]"><span className="h-1.5 w-1.5 rounded-full bg-[#69a98a]" />Local</span>}</td>
              {teamByIncident && <td className="px-4 py-3.5 text-xs text-[#687671]">{teamName(teamByIncident[i.id])}</td>}
              <td className="whitespace-nowrap px-4 py-3.5 text-[11px] text-[#7d8985]">{formatDate(i.created_at)}</td>
              {actions && <td className="px-4 py-3.5 text-right">{actions(i)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
