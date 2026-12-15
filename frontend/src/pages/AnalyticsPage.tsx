import { useQuery } from "@tanstack/react-query";
import { Activity, BadgeCheck, FlaskConical, Gauge, Target, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CardSkeleton, EmptyState, ErrorState, PageHeader } from "@/components/common";
import { DemoBanner } from "@/components/triage/AiPanels";
import { CHART_AXIS_TICK, CHART_GRID, CHART_PALETTE, CHART_TOOLTIP_STYLE } from "@/components/charts";
import { Badge, Card, CardContent, CardHeader, CardTitle, Select } from "@/components/ui/primitives";
import { api } from "@/lib/endpoints";
import type { Evaluations } from "@/lib/schemas";
import { num, pct } from "@/lib/utils";

type Experiment = Evaluations["experiments"][number];

function MetricTile({ label, value, note, icon: Icon, tone }: { label: string; value: string; note: string; icon: LucideIcon; tone: "blue" | "green" | "amber" | "violet" }) {
  const tones = {
    blue: "bg-[#edf1ff] text-[#5068e8]",
    green: "bg-[#e6f7f0] text-[#168363]",
    amber: "bg-[#fff4e2] text-[#c18422]",
    violet: "bg-[#f2edfc] text-[#8060c8]",
  };
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#82918c]">{label}</p>
            <p className="mt-2 text-[26px] font-semibold leading-none tracking-[-0.05em] text-[#243630]">{value}</p>
          </div>
          <span className={`grid h-9 w-9 place-items-center rounded-xl ${tones[tone]}`}>
            <Icon className="h-4 w-4" aria-hidden />
          </span>
        </div>
        <p className="mt-3 truncate text-[10px] text-[#8b9793]" title={note}>{note}</p>
      </CardContent>
    </Card>
  );
}

function ComparisonTable({ exp }: { exp: Experiment }) {
  const showTopK = exp.rows.some((r) => r.test?.top1 != null);
  const showHp = exp.rows.some((r) => r.test?.high_priority_recall != null);
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[620px] text-left text-sm">
        <caption className="sr-only">Model comparison for {exp.experiment}</caption>
        <thead className="text-[9px] uppercase tracking-[0.12em] text-slate-500">
          <tr>
            <th scope="col" className="py-2 pr-3">Model</th>
            <th scope="col" className="px-3">Type</th>
            <th scope="col" className="px-3">Val macro F1</th>
            <th scope="col" className="px-3">Test macro F1</th>
            <th scope="col" className="px-3">Weighted F1</th>
            <th scope="col" className="px-3">Accuracy</th>
            {showTopK && <th scope="col" className="px-3">Top-3</th>}
            {showHp && <th scope="col" className="px-3">High-priority recall</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {exp.rows.map((r) => (
            <tr key={r.name} className={r.name === exp.selected ? "bg-[#eef1ff]" : "transition-colors hover:bg-[#f8faf9]"}>
              <th scope="row" className="py-3 pr-3 font-semibold text-[#354640]">
                {r.name}
                {r.name === exp.selected && <Badge tone="sky" className="ml-2">selected on validation</Badge>}
                {r.name === exp.deploy_choice && r.name !== exp.selected && <Badge tone="teal" className="ml-2">deployed</Badge>}
              </th>
              <td className="px-3 text-xs text-slate-500">{r.kind}</td>
              <td className="px-3">{num(r.val_macro_f1)}</td>
              <td className="px-3">{num(r.test?.macro_f1)}</td>
              <td className="px-3">{num(r.test?.weighted_f1)}</td>
              <td className="px-3">{num(r.test?.accuracy)}</td>
              {showTopK && <td className="px-3">{num(r.test?.top3)}</td>}
              {showHp && <td className="px-3">{num(r.test?.high_priority_recall)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ConfusionMatrix({ labels, matrix }: { labels: string[]; matrix: number[][] }) {
  const max = Math.max(1, ...matrix.flat());
  return (
    <div className="overflow-x-auto">
      <table className="text-xs" aria-label="Confusion matrix (rows: true, columns: predicted)">
        <thead>
          <tr>
            <th scope="col" className="p-1 text-left text-slate-400">true ↓ / pred →</th>
            {labels.map((l) => <th key={l} scope="col" className="max-w-24 truncate p-1 font-medium" title={l}>{l}</th>)}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, i) => (
            <tr key={labels[i]}>
              <th scope="row" className="max-w-32 truncate p-1 text-left font-medium" title={labels[i]}>{labels[i]}</th>
              {row.map((v, j) => (
                <td
                  key={j}
                  className="min-w-9 p-2 text-center font-medium"
                  style={{
                    backgroundColor: `rgba(80, 104, 232, ${0.06 + (v / max) * 0.48})`,
                    color: v / max > 0.58 ? "#fff" : "#34433f",
                  }}
                  title={`${labels[i]} predicted as ${labels[j]}: ${v}`}
                >
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ExperimentView({ exp }: { exp: Experiment }) {
  const detail = exp.selected_detail;
  const support = (detail?.per_class ?? []).map((p) => ({ name: p.label, support: p.support ?? 0 })).sort((a, b) => b.support - a.support);
  const bins = exp.calibration?.reliability_bins ?? [];
  const ds = exp.dataset ?? {};
  const selected = exp.rows.find((row) => row.name === exp.selected) ?? exp.rows[0];
  const test = selected?.test;
  const sampleSize = test?.n == null ? "Test split" : `n = ${test.n} held-out cases`;
  return (
    <div className="space-y-6">
      {exp.is_demo && <DemoBanner message="These results come from SYNTHETIC demo data and are not evidence of real-world performance." />}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile label="Test macro F1" value={num(test?.macro_f1)} note={`${selected?.name ?? "Selected model"} · ${sampleSize}`} icon={Target} tone="blue" />
        <MetricTile label="Test accuracy" value={num(test?.accuracy)} note="Held-out split · not training accuracy" icon={BadgeCheck} tone="green" />
        <MetricTile label="Weighted F1" value={num(test?.weighted_f1)} note="Weighted by class support" icon={Activity} tone="amber" />
        <MetricTile label="Top-3 accuracy" value={num(test?.top3)} note="Where measured for this task" icon={Gauge} tone="violet" />
      </div>
      <Card>
        <CardHeader className="items-center border-b border-[#edf1ef] pb-4">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#edf1ff] text-[#5068e8]"><FlaskConical className="h-4 w-4" aria-hidden /></span>
            <div>
              <CardTitle>Model comparison</CardTitle>
              <p className="mt-1 text-[10px] text-[#899590]">{exp.experiment}</p>
            </div>
          </div>
          <Badge tone={exp.is_demo ? "violet" : "green"}>{exp.is_demo ? "Synthetic demo" : "Real data"}</Badge>
        </CardHeader>
        <CardContent className="space-y-3">
          {exp.finding && <p className="rounded-xl border border-[#dceee5] bg-[#f1faf5] px-3.5 py-3 text-xs leading-5 text-[#3e705a]">{exp.finding}</p>}
          <ComparisonTable exp={exp} />
          <dl className="grid gap-3 border-t border-[#edf1ef] pt-4 text-[10px] text-slate-600 sm:grid-cols-4">
            <div><dt className="font-semibold uppercase tracking-wide text-slate-400">Provenance</dt><dd className="mt-1">{exp.provenance}</dd></div>
            <div><dt className="font-semibold uppercase tracking-wide text-slate-400">Seed</dt><dd className="mt-1">{exp.seed ?? "—"}</dd></div>
            <div><dt className="font-semibold uppercase tracking-wide text-slate-400">Dataset fingerprint</dt><dd className="mt-1 font-mono">{String(ds.fingerprint ?? "—")}</dd></div>
            <div><dt className="font-semibold uppercase tracking-wide text-slate-400">Rows</dt><dd className="mt-1">{String(ds.rows ?? ds.rows_total ?? "—")}</dd></div>
          </dl>
          {exp.split != null && <p className="text-xs text-slate-500">Split: {formatSplit(exp.split)}</p>}
        </CardContent>
      </Card>

      {detail?.confusion && (
        <Card>
          <CardHeader><CardTitle>Confusion matrix — {exp.selected}</CardTitle></CardHeader>
          <CardContent><ConfusionMatrix labels={detail.confusion.labels} matrix={detail.confusion.matrix} /></CardContent>
        </Card>
      )}
      {detail && !detail.confusion && <EmptyState title="Confusion matrix omitted" hint="Too many classes to display legibly; see the report JSON." />}

      {detail && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Per-class performance — {exp.selected}</CardTitle></CardHeader>
            <CardContent className="max-h-72 overflow-auto">
              <table className="w-full text-xs">
                <thead className="text-left text-slate-500"><tr><th scope="col">Class</th><th scope="col">Precision</th><th scope="col">Recall</th><th scope="col">F1</th><th scope="col">Support</th></tr></thead>
                <tbody>
                  {detail.per_class.map((p) => (
                    <tr key={p.label} className="border-t border-slate-50"><th scope="row" className="py-1 text-left font-medium">{p.label}</th><td>{num(p.precision)}</td><td>{num(p.recall)}</td><td>{num(p.f1)}</td><td>{p.support}</td></tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Class imbalance (test support)</CardTitle></CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer>
                <BarChart data={support.slice(0, 15)} layout="vertical" margin={{ left: 30 }}>
                  <defs>
                    <linearGradient id="supportGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#5068e8" />
                      <stop offset="100%" stopColor="#7f93f2" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 6" stroke={CHART_GRID} horizontal={false} />
                  <XAxis type="number" allowDecimals={false} axisLine={false} tickLine={false} tick={CHART_AXIS_TICK} />
                  <YAxis type="category" dataKey="name" width={110} axisLine={false} tickLine={false} tick={CHART_AXIS_TICK} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} cursor={{ fill: "#f3f5ff" }} />
                  <Bar dataKey="support" name="Test examples" fill="url(#supportGradient)" radius={[0, 7, 7, 0]} maxBarSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {exp.calibration && bins.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Calibration reliability ({exp.calibration.method ?? "calibrated"})</CardTitle>
            <span className="text-xs text-slate-500">ECE {num(exp.calibration.ece_top_label)} · Brier {num(exp.calibration.brier)}</span>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer>
              <LineChart data={bins}>
                <CartesianGrid strokeDasharray="3 6" stroke={CHART_GRID} vertical={false} />
                <XAxis dataKey="bin" axisLine={false} tickLine={false} tick={CHART_AXIS_TICK} />
                <YAxis domain={[0, 1]} axisLine={false} tickLine={false} tick={CHART_AXIS_TICK} tickFormatter={(v) => pct(v, 0)} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={(v) => pct(Number(v))} />
                <Line dataKey="confidence" name="Mean confidence" type="monotone" stroke={CHART_PALETTE[0]} strokeWidth={2.5} dot={{ r: 3, fill: CHART_PALETTE[0], stroke: "#fff", strokeWidth: 2 }} activeDot={{ r: 5 }} />
                <Line dataKey="accuracy" name="Observed accuracy" type="monotone" stroke={CHART_PALETTE[1]} strokeWidth={2.5} dot={{ r: 3, fill: CHART_PALETTE[1], stroke: "#fff", strokeWidth: 2 }} activeDot={{ r: 5 }} />
                <Legend verticalAlign="bottom" height={28} iconType="circle" iconSize={7} wrapperStyle={{ color: "#697873", fontSize: 10 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function formatSplit(split: unknown): string {
  if (typeof split === "string") return split;
  if (split && typeof split === "object") {
    const s = split as Record<string, unknown>;
    const sizes = ["n_train", "n_val", "n_test"].every((k) => typeof s[k] === "number")
      ? ` (${s.n_train} train / ${s.n_val} val / ${s.n_test} test)`
      : "";
    if (typeof s.strategy === "string") return `${s.strategy}${sizes}`;
  }
  return JSON.stringify(split);
}

export default function AnalyticsPage() {
  const evals = useQuery({ queryKey: ["evaluations"], queryFn: api.evaluations });
  const metrics = useQuery({ queryKey: ["model-metrics"], queryFn: api.modelMetrics });
  const [sel, setSel] = useState("");

  if (evals.isPending) return <CardSkeleton rows={6} />;
  if (evals.isError) return <ErrorState error={evals.error} onRetry={() => evals.refetch()} />;

  // Real-data experiments first so the default view is never a synthetic demo.
  const exps = [...evals.data.experiments].sort((a, b) => Number(a.is_demo) - Number(b.is_demo));
  const active = exps.find((e) => e.experiment === sel) ?? exps[0];

  return (
    <>
      <PageHeader eyebrow="INTELLIGENCE / EVALUATION" title="Analytics" subtitle="Measured offline results on held-out test splits. Nothing here is computed in the browser." />
      <p className="mb-4 text-xs text-slate-500">{evals.data.message}</p>
      {!active ? (
        <EmptyState title="No evaluation results available" hint="Run python -m app.scripts.rag_eval in backend/ to generate result files." />
      ) : (
        <>
          <div className="mb-4 max-w-md">
            <Select aria-label="Experiment" value={active.experiment} onChange={(e) => setSel(e.target.value)}>
              {exps.map((e) => (
                <option key={e.experiment} value={e.experiment}>{e.experiment} — {e.is_demo ? "SYNTHETIC DEMO" : "real"}</option>
              ))}
            </Select>
          </div>
          <ExperimentView exp={active} />
        </>
      )}
      <Card className="mt-6">
        <CardHeader><CardTitle>Registered model versions</CardTitle></CardHeader>
        <CardContent className="text-sm">
          {metrics.isPending ? <CardSkeleton rows={1} /> : metrics.isError ? <ErrorState error={metrics.error} /> : metrics.data.models.length === 0 ? (
            <p className="text-slate-500">{metrics.data.message}</p>
          ) : (
            <ul className="space-y-1">
              {metrics.data.models.map((m) => (
                <li key={m.id} className="flex flex-wrap justify-between gap-2"><span>{m.name} <span className="font-mono text-xs text-slate-500">{m.version}</span></span><Badge tone="slate">{m.status}</Badge></li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </>
  );
}
