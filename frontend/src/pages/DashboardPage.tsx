import { useQuery } from "@tanstack/react-query";
import { Activity, ArrowRight, BadgeCheck, BarChart3, CalendarDays, CircleDot, Clock3, FilePlus2, Inbox, PieChart as PieIcon, TicketCheck, TriangleAlert, type LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CardSkeleton, ErrorState, PageHeader, UnavailableNote } from "@/components/common";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";
import { CHART_AXIS_TICK, CHART_GRID, CHART_PALETTE, CHART_TOOLTIP_STYLE } from "@/components/charts";
import { api } from "@/lib/endpoints";
import { pct } from "@/lib/utils";

export const PALETTE = CHART_PALETTE;

function Stat({ label, value, hint, icon: Icon, tone }: { label: string; value: string | number; hint?: string; icon: LucideIcon; tone: "mint" | "blue" | "amber" | "violet" }) {
  const tones = {
    mint: "bg-[#e7f6ef] text-[#23805f]",
    blue: "bg-[#eaf1fb] text-[#4c6f9d]",
    amber: "bg-[#fff3df] text-[#a8751d]",
    violet: "bg-[#f0edfb] text-[#7464a7]",
  };
  return (
    <Card className="group transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(24,43,39,0.07)]">
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wide text-[#778580]">{label}</p>
            <p className="mt-2 text-[28px] font-semibold leading-none tracking-[-0.05em] text-[#1d2c28]">{value}</p>
          </div>
          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tones[tone]}`}>
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden />
          </span>
        </div>
        {hint && <p className="mt-3 text-[10px] leading-4 text-[#899590]">{hint}</p>}
      </CardContent>
    </Card>
  );
}

function toData(rec: Record<string, number>) {
  return Object.entries(rec).map(([name, value]) => ({ name, value }));
}

function ChartCard({ title, detail, icon: Icon, badge, children, empty }: { title: string; detail: string; icon: LucideIcon; badge?: string; children: React.ReactNode; empty?: string }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="items-center border-b border-[#edf1ef] pb-4">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f0f4f2] text-[#566d65]">
            <Icon className="h-4 w-4" aria-hidden />
          </span>
          <div>
            <CardTitle>{title}</CardTitle>
            <p className="mt-1 text-[10px] text-[#899590]">{detail}</p>
          </div>
        </div>
        {badge && <Badge tone="slate">{badge}</Badge>}
      </CardHeader>
      <CardContent className="p-3 sm:p-5">{empty ? <UnavailableNote>{empty}</UnavailableNote> : <div className="h-[270px]">{children}</div>}</CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const q = useQuery({ queryKey: ["overview"], queryFn: api.overview });
  if (q.isPending)
    return (
      <>
        <PageHeader eyebrow="OPERATIONS / OVERVIEW" title="Overview" subtitle="Your incident operations at a glance." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <CardSkeleton key={i} rows={1} />)}</div>
      </>
    );
  if (q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />;
  const o = q.data;
  const perDay = Object.entries(o.incidents_per_day).map(([date, count]) => ({ date, count }));
  const priority = toData(o.by_approved_priority);
  const category = toData(o.by_approved_category);
  const priorityTotal = priority.reduce((sum, item) => sum + item.value, 0);

  return (
    <>
      <PageHeader
        eyebrow="OPERATIONS / OVERVIEW"
        title="Overview"
        subtitle="A live snapshot of incident intake, review, and team response."
        actions={
          <Button asChild>
            <Link to="/incidents/new"><FilePlus2 className="h-4 w-4" aria-hidden /> Create incident</Link>
          </Button>
        }
      />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dfe9e4] bg-white/75 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#e7f6ef] text-[#23805f]"><Activity className="h-4 w-4" aria-hidden /></span>
          <div>
            <p className="text-xs font-semibold text-[#33423e]">Operations snapshot</p>
            <p className="mt-0.5 text-[10px] text-[#87938f]">Counts reflect approved decisions and current incident states.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {o.synthetic_incidents > 0 && <Badge tone="violet">{o.synthetic_incidents} synthetic records</Badge>}
          <Link to="/incidents" className="inline-flex items-center gap-1 text-xs font-semibold text-[#277c63] hover:text-[#175b48]">
            View incidents <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total incidents" value={o.total_incidents} hint="All records visible to your role" icon={Activity} tone="mint" />
        <Stat label="New" value={o.by_status.NEW ?? 0} hint="Waiting to be triaged" icon={CircleDot} tone="blue" />
        <Stat label="Awaiting review" value={(o.by_status.TRIAGE_PENDING ?? 0) + (o.by_status.NEEDS_REVIEW ?? 0)} hint="Triage pending or needs analyst review" icon={Clock3} tone="amber" />
        <Stat label="Unassigned" value={o.unassigned} hint="No current team assignment" icon={Inbox} tone="violet" />
        <Stat label="Assigned" value={(o.by_status.ASSIGNED ?? 0) + (o.by_status.REASSIGNED ?? 0)} hint="Routed to a support team" icon={TicketCheck} tone="mint" />
        <Stat label="Accepted" value={o.by_status.ACCEPTED ?? 0} hint="Acknowledged by an engineer" icon={BadgeCheck} tone="blue" />
        <Stat label="Manual overrides" value={o.override_rate === null ? "n/a" : pct(o.override_rate)} hint={o.override_rate === null ? "No assignments yet" : `${o.overrides_total} of ${o.assignments_total} assignments`} icon={TriangleAlert} tone="amber" />
        <Stat label="Predictions recorded" value={o.predictions_total} hint={`Model state: ${o.model_status}`} icon={BarChart3} tone="violet" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ChartCard title="Approved priority mix" detail="Distribution of confirmed priority decisions." icon={PieIcon} badge={`${priorityTotal} approved`} empty={priority.length === 0 ? "No approved priorities yet." : undefined}>
          <ResponsiveContainer>
            <PieChart>
              <Pie data={priority} dataKey="value" nameKey="name" innerRadius="53%" outerRadius="73%" paddingAngle={3} stroke="#fff" strokeWidth={3}>
                {priority.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
              </Pie>
              <text x="50%" y="47%" textAnchor="middle" fill="#83908b" fontSize="9" fontWeight="700" letterSpacing="1.5">APPROVED</text>
              <text x="50%" y="57%" textAnchor="middle" fill="#243630" fontSize="22" fontWeight="700">{priorityTotal}</text>
              <Tooltip contentStyle={CHART_TOOLTIP_STYLE} itemStyle={{ color: "#354640" }} />
              <Legend verticalAlign="bottom" height={34} iconType="circle" iconSize={7} wrapperStyle={{ color: "#697873", fontSize: 10 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Approved categories" detail="Confirmed category volume, ranked by count." icon={BarChart3} badge={`${category.length} categories`} empty={category.length === 0 ? "No approved categories yet." : undefined}>
          <ResponsiveContainer>
            <BarChart data={category} layout="vertical" margin={{ left: 4, right: 12, top: 4, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 6" stroke={CHART_GRID} horizontal={false} />
              <XAxis type="number" allowDecimals={false} axisLine={false} tickLine={false} tick={CHART_AXIS_TICK} />
              <YAxis type="category" dataKey="name" width={104} axisLine={false} tickLine={false} tick={CHART_AXIS_TICK} />
              <Tooltip contentStyle={CHART_TOOLTIP_STYLE} cursor={{ fill: "#f3f7f5" }} />
              <Bar dataKey="value" name="Incidents" radius={[0, 7, 7, 0]} maxBarSize={24}>
                {category.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Retrieval agreement" detail="Distribution of recorded similarity-weighted agreement scores." icon={Activity} badge="Heuristic, not probability" empty={o.confidence_histogram.length === 0 ? "No prediction with a retrieval-agreement confidence has been recorded yet." : undefined}>
          <ResponsiveContainer>
            <BarChart data={o.confidence_histogram}>
              <defs>
                <linearGradient id="agreementGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#16a37f" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#9bdfc2" stopOpacity={0.72} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 6" stroke={CHART_GRID} vertical={false} />
              <XAxis dataKey="bin" axisLine={false} tickLine={false} tick={CHART_AXIS_TICK} />
              <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={CHART_AXIS_TICK} />
              <Tooltip contentStyle={CHART_TOOLTIP_STYLE} cursor={{ fill: "#f3f7f5" }} />
              <Bar dataKey="count" name="Predictions" fill="url(#agreementGradient)" radius={[7, 7, 2, 2]} maxBarSize={42} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Incident intake" detail="New incidents created each day." icon={CalendarDays} badge={`${perDay.length} days`} empty={perDay.length === 0 ? "No incidents yet." : undefined}>
          <ResponsiveContainer>
            <AreaChart data={perDay} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
              <defs>
                <linearGradient id="intakeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5068e8" stopOpacity={0.26} />
                  <stop offset="90%" stopColor="#5068e8" stopOpacity={0.015} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 6" stroke={CHART_GRID} vertical={false} />
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={CHART_AXIS_TICK} minTickGap={18} />
              <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={CHART_AXIS_TICK} />
              <Tooltip contentStyle={CHART_TOOLTIP_STYLE} cursor={{ stroke: "#9daae9", strokeDasharray: "4 4" }} />
              <Area type="monotone" dataKey="count" name="Incidents" stroke="#5068e8" strokeWidth={2.5} fill="url(#intakeGradient)" activeDot={{ r: 5, fill: "#5068e8", stroke: "#fff", strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
      <div className="mt-4 space-y-2">
        <UnavailableNote>Per-day assignment trends are not exposed by the API yet; only incident-creation volume is shown.</UnavailableNote>
        <p className="text-xs leading-5 text-[#84918d]">{o.note}</p>
      </div>
    </>
  );
}
