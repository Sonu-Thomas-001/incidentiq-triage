import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { CardSkeleton, ErrorState, PageHeader, Pagination, useTeams } from "@/components/common";
import { IncidentTable } from "@/components/IncidentTable";
import { Button, Card, CardContent, Input, Select } from "@/components/ui/primitives";
import { api } from "@/lib/endpoints";
import { PRIORITIES, STATUSES } from "@/lib/schemas";

const PAGE_SIZE = 15;

export default function IncidentsPage() {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [teamId, setTeamId] = useState("");
  const { teams } = useTeams();

  const filters = { page, page_size: PAGE_SIZE, q: q.trim() || undefined, status: status || undefined, priority: priority || undefined, team_id: teamId || undefined };
  const query = useQuery({
    queryKey: ["incidents", filters],
    queryFn: () => api.listIncidents(filters),
    placeholderData: keepPreviousData,
  });
  const reset = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setPage(1);
  };

  return (
    <>
      <PageHeader
        eyebrow="OPERATIONS / INCIDENTS"
        title="Incident Explorer"
        subtitle="Search and filter incidents you are allowed to see."
        actions={
          <Button asChild>
            <Link to="/incidents/new">New incident</Link>
          </Button>
        }
      />
      <Card className="mb-5">
        <CardContent className="p-4 sm:p-5">
          <form role="search" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(240px,1.5fr)_repeat(3,minmax(150px,1fr))]" onSubmit={(e) => e.preventDefault()}>
            <label className="relative block">
              <span className="sr-only">Search incidents</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#91a09c]" aria-hidden />
              <Input aria-label="Search title" placeholder="Search incident titles" className="pl-9" value={q} onChange={(e) => reset(setQ)(e.target.value)} />
            </label>
            <Select aria-label="Filter by status" value={status} onChange={(e) => reset(setStatus)(e.target.value)}>
              <option value="">Every status</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s.replaceAll("_", " ")}</option>
              ))}
            </Select>
            <Select aria-label="Filter by priority" value={priority} onChange={(e) => reset(setPriority)(e.target.value)}>
              <option value="">Every priority</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </Select>
            <Select aria-label="Filter by team" value={teamId} onChange={(e) => reset(setTeamId)(e.target.value)}>
              <option value="">Every team</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </Select>
          </form>
        </CardContent>
      </Card>
      <div className="mb-3 flex items-center justify-between gap-3 px-1">
        <p className="text-xs font-semibold text-[#465651]">Incident records</p>
        {!query.isPending && !query.isError && <p className="text-[11px] text-[#87938f]">{query.data.total} total</p>}
      </div>
      {query.isPending ? (
        <CardSkeleton rows={6} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <>
          <IncidentTable items={query.data.items} emptyHint="Try clearing filters, or create a new incident." />
          <Pagination page={page} pageSize={PAGE_SIZE} total={query.data.total} onPage={setPage} />
        </>
      )}
    </>
  );
}
