import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, FileText, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { errorMessage, PageHeader, StatusChip } from "@/components/common";
import { Button, Card, CardContent, CardHeader, CardTitle, Field, Input, Select, Textarea } from "@/components/ui/primitives";
import { api } from "@/lib/endpoints";
import type { IncidentDetail } from "@/lib/schemas";

export const incidentFormSchema = z.object({
  title: z.string().trim().min(5, "Short description needs at least 5 characters").max(200, "Keep it under 200 characters"),
  description: z.string().trim().min(10, "Describe the problem in at least 10 characters").max(8000, "Description is too long"),
  service: z.string().max(100).optional(),
  impact: z.coerce.number().int().min(1).max(3),
  urgency: z.coerce.number().int().min(1).max(3),
  location: z.string().max(100).optional(),
  affected_users: z.string().max(100).optional(),
});
export type IncidentFormValues = z.input<typeof incidentFormSchema>;

// The backend stores only title + description, so optional metadata is appended as plain text.
export function composeDescription(v: z.output<typeof incidentFormSchema>): string {
  const meta = [
    v.service && `Service: ${v.service}`,
    v.location && `Location: ${v.location}`,
    v.affected_users && `Affected users: ${v.affected_users}`,
  ].filter(Boolean);
  return meta.length ? `${v.description}\n\n---\n${meta.join("\n")}` : v.description;
}

const LEVELS = [
  { v: 1, label: "1 – High" },
  { v: 2, label: "2 – Medium" },
  { v: 3, label: "3 – Low" },
];

export default function CreateIncidentPage() {
  const qc = useQueryClient();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<IncidentFormValues, unknown, z.output<typeof incidentFormSchema>>({
    resolver: zodResolver(incidentFormSchema),
    defaultValues: { impact: 2, urgency: 2 },
  });

  const create = useMutation({
    mutationFn: (v: z.output<typeof incidentFormSchema>) =>
      api.createIncident({ title: v.title, description: composeDescription(v) }),
    onSuccess: () => {
      toast.success("Incident created");
      qc.invalidateQueries({ queryKey: ["incidents"] });
      qc.invalidateQueries({ queryKey: ["overview"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const created: IncidentDetail | undefined = create.data;
  const vals = create.variables;

  return (
    <>
      <PageHeader eyebrow="OPERATIONS / INTAKE" title="Create Incident" subtitle="The original text is stored immutably; triage recommendations are kept separate." />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card>
          <CardHeader className="items-center border-b border-[#edf1ef] pb-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#e7f6ef] text-[#277c63]"><FileText className="h-[18px] w-[18px]" aria-hidden /></span>
              <div>
                <CardTitle>Incident details</CardTitle>
                <p className="mt-1 text-[11px] text-[#84918d]">Capture the issue as reported.</p>
              </div>
            </div>
            <span className="text-[10px] font-medium text-[#95a09c]">Required fields marked by validation</span>
          </CardHeader>
          <CardContent>
            <form
              noValidate
              className="space-y-5 pt-1"
              onSubmit={handleSubmit((v) => create.mutate(v))}
              aria-label="Create incident form"
            >
              <Field label="Short description" htmlFor="title" error={errors.title?.message}>
                <Input id="title" {...register("title")} />
              </Field>
              <Field label="Detailed description" htmlFor="description" hint="Include symptoms, when it started, and who or what is affected." error={errors.description?.message}>
                <Textarea id="description" rows={7} placeholder="Describe what happened and what you have already tried…" {...register("description")} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Service" htmlFor="service" hint="Optional" error={errors.service?.message}>
                  <Input id="service" placeholder="e.g. VPN" {...register("service")} />
                </Field>
                <Field label="Impact" htmlFor="impact">
                  <Select id="impact" {...register("impact")}>
                    {LEVELS.map((l) => <option key={l.v} value={l.v}>{l.label}</option>)}
                  </Select>
                </Field>
                <Field label="Urgency" htmlFor="urgency">
                  <Select id="urgency" {...register("urgency")}>
                    {LEVELS.map((l) => <option key={l.v} value={l.v}>{l.label}</option>)}
                  </Select>
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Location" htmlFor="location" hint="Optional">
                  <Input id="location" {...register("location")} />
                </Field>
                <Field label="Affected users" htmlFor="affected_users" hint="Optional">
                  <Input id="affected_users" {...register("affected_users")} />
                </Field>
              </div>
              <div className="flex gap-2 rounded-xl border border-[#e5ebe8] bg-[#f7faf8] p-3 text-xs leading-5 text-[#6e7c77]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#528a73]" aria-hidden />
                <p>
                Service, location and affected users are appended to the description (the API has no separate fields).
                Impact and urgency are used by the priority policy at triage time.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 border-t border-[#edf1ef] pt-4">
                <Button type="submit" disabled={create.isPending}>
                  {create.isPending ? "Creating…" : "Create incident"}
                </Button>
                <Button variant="ghost" onClick={() => { reset(); create.reset(); }}>
                  Reset
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="xl:sticky xl:top-24" aria-live="polite">
          <CardHeader className="items-center">
            <div>
              <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[#91a09c]">NEXT STEP</p>
              <CardTitle>Review and triage</CardTitle>
            </div>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f0edfb] text-[#7566a5]"><ArrowRight className="h-4 w-4" aria-hidden /></span>
          </CardHeader>
          <CardContent>
            {created ? (
              <div className="space-y-3 text-sm">
                <p className="flex items-center gap-2 font-semibold text-[#27805f]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden /> Saved
                </p>
                <p className="font-semibold leading-5 text-[#293a35]">{created.title}</p>
                <div className="flex items-center gap-2">
                  <StatusChip status={created.status} />
                  <span className="font-mono text-xs text-slate-400">{created.id.slice(0, 8)}</span>
                </div>
                <Button asChild className="w-full justify-between">
                  <Link to={`/incidents/${created.id}?impact=${vals?.impact ?? ""}&urgency=${vals?.urgency ?? ""}`}>
                    Open triage workspace <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs leading-5 text-[#75827e]">After saving, you can review the incident, run the recommendation workflow, and record an analyst decision.</p>
                <ol className="space-y-3">
                  {["Incident saved as reported", "Recommendation and evidence reviewed", "Assignment approved by an analyst"].map((step, index) => (
                    <li key={step} className="flex items-center gap-2.5">
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-[#f0f4f2] text-[10px] font-bold text-[#75827e]">{index + 1}</span>
                      <span className="text-[11px] text-[#71807b]">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
