import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Check, ShieldCheck, Sparkles } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useLocation } from "react-router-dom";
import { z } from "zod";
import { errorMessage } from "@/components/common";
import { Button, Field, Input } from "@/components/ui/primitives";
import { useAuth } from "@/lib/auth";

const schema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});
type Values = z.infer<typeof schema>;

const FLOW = [
  { number: "01", title: "Find relevant history", detail: "Surface similar, previously assigned incidents." },
  { number: "02", title: "Review with context", detail: "Keep evidence and uncertainty visible to the analyst." },
  { number: "03", title: "Approve deliberately", detail: "Record the decision and its audit trail." },
];

export default function LoginPage() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  if (user) return <Navigate to={(location.state as { from?: string } | null)?.from ?? "/"} replace />;

  return (
    <div className="grid min-h-screen bg-[#f3f6f5] lg:grid-cols-[minmax(0,1.08fr)_minmax(420px,0.92fr)]">
      <section className="relative isolate flex min-h-0 flex-col overflow-hidden bg-[#15231f] px-6 py-6 text-white sm:px-10 lg:min-h-screen lg:px-14 lg:py-10" aria-label="About IncidentIQ">
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden>
          <div className="absolute -right-36 -top-40 h-[520px] w-[520px] rounded-full border border-white/[0.07]" />
          <div className="absolute -right-12 -top-16 h-[380px] w-[380px] rounded-full border border-white/[0.07]" />
          <div className="absolute -bottom-48 -left-36 h-[520px] w-[520px] rounded-full bg-[#1f8d6a]/20 blur-[100px]" />
          <div className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: "radial-gradient(#b4f0d1 0.7px, transparent 0.7px)", backgroundSize: "20px 20px" }} />
        </div>

        <div className="relative flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-[15px] bg-[#d2f3df] text-[#17483b]">
            <Sparkles className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <p className="text-[17px] font-semibold tracking-[-0.04em]">IncidentIQ</p>
            <p className="mt-0.5 text-[9px] font-bold tracking-[0.2em] text-[#98aaa4]">TRIAGE OPERATIONS</p>
          </div>
        </div>

        <div className="relative my-7 grid gap-7 lg:my-auto lg:grid-cols-[minmax(0,1fr)_minmax(220px,0.72fr)] lg:items-end lg:gap-8 lg:py-20">
          <div className="max-w-[550px]">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#b7ead0]/20 bg-white/[0.05] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#b7ead0]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8de0b5]" />
              Analyst-first incident response
            </p>
            <h1 className="max-w-xl text-[34px] font-semibold leading-[1.08] tracking-[-0.055em] sm:text-5xl lg:text-[56px]">
              Move from noisy tickets to <span className="text-[#9ce7c0]">clear decisions.</span>
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-7 text-[#b5c2bd] sm:text-base">
              Relevant history, transparent recommendations, and a human-approved audit trail — together in one workspace.
            </p>
          </div>

          <div className="relative hidden rounded-[22px] border border-white/[0.1] bg-[#1b2c27]/85 p-4 shadow-[0_24px_70px_rgba(0,0,0,0.18)] backdrop-blur-md sm:p-5 lg:block">
            <div className="mb-4 flex items-center justify-between border-b border-white/[0.08] pb-3">
              <div>
                <p className="text-xs font-semibold text-white">A considered workflow</p>
                <p className="mt-1 text-[10px] text-[#95a7a0]">AI assists. Analysts decide.</p>
              </div>
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#b7ead0]/10 text-[#a6e8c5]">
                <ShieldCheck className="h-4 w-4" aria-hidden />
              </span>
            </div>
            <ol className="space-y-1">
              {FLOW.map((step, index) => (
                <li key={step.number} className="flex gap-3 rounded-xl px-2 py-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-[#b7ead0]/15 bg-[#b7ead0]/[0.07] text-[10px] font-bold text-[#a6e8c5]">
                    {step.number}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#e4ece8]">{step.title}</p>
                    <p className="mt-1 text-[10px] leading-4 text-[#91a39c]">{step.detail}</p>
                  </div>
                  {index < FLOW.length - 1 && <Check className="mt-1 h-3.5 w-3.5 text-[#6db892]" aria-hidden />}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="relative flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.09] pt-5 text-[10px] text-[#91a39c]">
          <span>IIT Guwahati · DA377 · academic demonstration</span>
          <span className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#86d6aa]" /> Human review stays in control</span>
        </div>
      </section>

      <section className="flex items-center justify-center px-5 py-12 sm:px-10 lg:px-14" aria-label="Sign in">
        <div className="w-full max-w-[410px]">
          <div className="mb-8 lg:hidden">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#338267]">IncidentIQ / Operations</p>
          </div>
          <div className="mb-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#268064]">Welcome back</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.05em] text-[#172321]">Sign in to your workspace</h2>
            <p className="mt-2 text-sm leading-6 text-[#74817d]">Use your analyst, engineer, reporter, or administrator account.</p>
          </div>

          <form
            className="space-y-5"
            noValidate
            onSubmit={handleSubmit(async (values) => {
              setError(null);
              try {
                await login(values.email, values.password);
              } catch (e) {
                setError(errorMessage(e));
              }
            })}
          >
            <Field label="Email" htmlFor="email" error={errors.email?.message}>
              <Input id="email" type="email" autoComplete="username" placeholder="name@company.com" {...register("email")} />
            </Field>
            <Field label="Password" htmlFor="password" error={errors.password?.message}>
              <Input id="password" type="password" autoComplete="current-password" placeholder="Enter your password" {...register("password")} />
            </Field>
            {error && (
              <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700">
                {error}
              </p>
            )}
            <Button type="submit" className="h-12 w-full justify-between px-4" disabled={isSubmitting}>
              <span>{isSubmitting ? "Signing in…" : "Sign in"}</span>
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          </form>

          <div className="mt-6 rounded-2xl border border-[#e1e9e5] bg-white/75 p-4">
            <p className="text-xs font-semibold text-[#34443f]">Using a demo account?</p>
            <p className="mt-1.5 text-xs leading-5 text-[#74817d]">
              Demo accounts use the <code className="rounded bg-[#edf3f0] px-1 py-0.5 text-[#3d6658]">*@synthetic.example</code> email domain. The password is the <code className="rounded bg-[#edf3f0] px-1 py-0.5 text-[#3d6658]">DEMO_PASSWORD</code> configured when the backend was seeded.
            </p>
          </div>
          <p className="mt-6 text-center text-[10px] text-[#9aa6a2]">Your session is managed by the IncidentIQ backend.</p>
        </div>
      </section>
    </div>
  );
}
