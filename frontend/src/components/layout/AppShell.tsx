import { Activity, BarChart3, ClipboardList, Cloud, FilePlus2, LayoutDashboard, ListChecks, LogOut, Menu, Settings, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/primitives";
import { ANALYST_ADMIN, STAFF, useAuth } from "@/lib/auth";
import type { Role } from "@/lib/schemas";
import { cn } from "@/lib/utils";

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles?: Role[];
}

export const NAV: NavItem[] = [
  { to: "/", label: "Overview", icon: LayoutDashboard, roles: ANALYST_ADMIN },
  { to: "/incidents", label: "Incident Explorer", icon: ClipboardList },
  { to: "/incidents/new", label: "Create Incident", icon: FilePlus2 },
  { to: "/queues", label: "Team Queues", icon: ListChecks, roles: STAFF },
  { to: "/analytics", label: "Analytics", icon: BarChart3, roles: ANALYST_ADMIN },
  { to: "/servicenow", label: "ServiceNow", icon: Cloud, roles: ANALYST_ADMIN },
  { to: "/admin", label: "Admin Settings", icon: Settings, roles: ANALYST_ADMIN },
];

const GROUPS = [
  { label: "WORKSPACE", items: NAV.slice(0, 4) },
  { label: "INSIGHTS", items: NAV.slice(4, 5) },
  { label: "CONNECTIONS", items: NAV.slice(5) },
];

function initials(name?: string) {
  return (name ?? "U")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}

export function AppShell() {
  const { user, logout, hasRole } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const page = NAV.find(({ to }) => to !== "/" && location.pathname === to);
  const title = location.pathname.endsWith("/audit")
    ? "Audit Timeline"
    : location.pathname === "/incidents/new"
      ? "Create Incident"
      : location.pathname.startsWith("/incidents/")
        ? "Incident Workspace"
        : page?.label ?? "Overview";
  const visibleGroups = GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.roles || hasRole(...item.roles)),
  })).filter((group) => group.items.length > 0);

  const navigation = (
    <nav aria-label="Main navigation" className="space-y-7 px-3 py-5">
      {visibleGroups.map((group) => (
        <div key={group.label}>
          <p className="mb-2 px-3 text-[9px] font-bold tracking-[0.2em] text-[#82918c]">{group.label}</p>
          <div className="space-y-1">
            {group.items.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/" || to === "/incidents"}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-[#b8c5c1] transition hover:bg-white/[0.07] hover:text-white",
                    isActive && "bg-white/[0.1] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)] before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-full before:bg-[#9be6c7]",
                  )
                }
              >
                <Icon className="h-[17px] w-[17px] shrink-0 text-[#879893] transition group-hover:text-[#d4e5df]" aria-hidden />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
        </div>
      ))}
    </nav>
  );

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-6">
        <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-[#d2f3df] text-[#17483b] shadow-[0_6px_18px_rgba(155,230,199,0.12)]">
          <Activity className="h-5 w-5" strokeWidth={2.5} aria-hidden />
        </span>
        <div>
          <p className="text-[16px] font-semibold tracking-[-0.04em] text-white">IncidentIQ</p>
          <p className="mt-0.5 text-[10px] font-medium tracking-[0.12em] text-[#91a39d]">TRIAGE OPERATIONS</p>
        </div>
      </div>
      <div className="h-px bg-white/[0.08]" />
      {navigation}
      <div className="mt-auto p-4">
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.04] p-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#243d36] text-[10px] font-bold text-[#b4f0d1]">
              <Sparkles className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#e2ebe7]">Human-led triage</p>
              <p className="mt-0.5 text-[10px] leading-4 text-[#90a19b]">Recommendations stay reviewable.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[252px_minmax(0,1fr)]">
      <aside className="hidden min-h-screen bg-[#15231f] lg:block">
        <div className="sticky top-0 h-screen">{sidebar}</div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 bg-[#12201d]/45 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)}>
          <aside className="h-full w-[min(84vw,300px)] bg-[#15231f] shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex justify-end px-3 pt-3">
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 hover:text-white" aria-label="Close menu" onClick={() => setOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-[#e4ebe8] bg-[#fbfcfb]/90 px-4 backdrop-blur-xl sm:px-6 lg:px-9">
          <div className="flex min-w-0 items-center gap-3">
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}>
              <Menu className="h-5 w-5" />
            </Button>
            <div className="min-w-0">
              <p className="hidden text-[9px] font-bold uppercase tracking-[0.18em] text-[#91a09c] sm:block">IncidentIQ / Operations</p>
              <h2 className="truncate text-sm font-semibold text-[#263632]">{title}</h2>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-[#e5ebe8] bg-white px-3 py-1.5 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2cab82]" aria-hidden />
              <span className="text-[11px] font-medium text-[#63716d]">Signed in</span>
            </div>
            <div className="hidden items-center gap-2.5 sm:flex">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[#e6f4ee] text-xs font-bold text-[#276d57]">{initials(user?.full_name)}</span>
              <div className="hidden min-w-0 md:block">
                <p className="max-w-40 truncate text-xs font-semibold text-[#273632]">{user?.full_name}</p>
                <p className="mt-0.5 text-[10px] text-[#7c8985]">{user?.role.replaceAll("_", " ")}</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={logout} aria-label="Sign out">
              <LogOut className="h-3.5 w-3.5" aria-hidden />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1480px] p-4 sm:p-6 lg:px-9 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
