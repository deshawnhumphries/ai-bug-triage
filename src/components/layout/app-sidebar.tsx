
import Link from "next/link";
import {
  Bug,
  LayoutDashboard,
  PlusCircle,
  Ticket,
  Settings,
} from "lucide-react";

const navigationItems = [
  {
    label: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
    active: true,
  },
  {
    label: "Submit Bug",
    href: "/bugs/new",
    icon: PlusCircle,
    active: false,
  },
  {
    label: "Tickets",
    href: "/tickets",
    icon: Ticket,
    active: false,
  },
];

export function AppSidebar() {
  return (
    <aside className="flex h-full w-[228px] shrink-0 flex-col border-r border-border bg-white">
      {/* Brand */}
      <div className="flex h-16 items-center gap-3 border-b border-border px-5">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-white">
          <Bug className="size-5" />
        </div>

        <div className="flex flex-col">
          <span className="text-sm font-semibold tracking-tight text-slate-900">
            BugTriage AI
          </span>
          <span className="text-xs text-muted-foreground">
            Triage workspace
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-6 px-3 py-6">
        <div>
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Workspace
          </p>

          <div className="space-y-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={item.active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    item.active
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon className="size-[18px]" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Footer */}
      <div className="border-t border-border p-3">
        <Link
          href="/settings"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <Settings className="size-[18px]" />
          Settings
        </Link>
      </div>
    </aside>
  );
}
