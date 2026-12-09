
import Link from "next/link";
import {
  Bug,
  LayoutDashboard,
  Menu,
  PlusCircle,
  Ticket,
  Settings,
} from "lucide-react";

const navigationItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Submit Bug", href: "/bugs/new", icon: PlusCircle },
  { label: "Tickets", href: "/tickets", icon: Ticket },
];

export function AppMobileNav() {
  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-white px-4 md:hidden">
      <Link href="/" className="flex items-center gap-2">
        <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-white">
          <Bug className="size-5" />
        </span>
        <span className="text-sm font-semibold text-slate-900">
          BugTriage AI
        </span>
      </Link>

      <details className="relative">
        <summary
          aria-label="Open navigation menu"
          className="flex size-10 cursor-pointer list-none items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 [&::-webkit-details-marker]:hidden"
        >
          <Menu className="size-5" />
        </summary>

        <nav className="absolute right-0 top-12 z-50 w-56 rounded-lg border border-border bg-white p-2 shadow-lg">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-100"
              >
                <Icon className="size-[18px]" />
                {item.label}
              </Link>
            );
          })}

          <div className="my-2 border-t border-border" />

          <Link
            href="/settings"
            className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-100"
          >
            <Settings className="size-[18px]" />
            Settings
          </Link>
        </nav>
      </details>
    </header>
  );
}
