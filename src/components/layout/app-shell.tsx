import { Suspense, type ReactNode } from "react";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppMobileNav } from "@/components/layout/app-mobile-nav";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop sidebar */}
      <div className="sticky top-0 hidden h-screen shrink-0 md:block">
        <Suspense fallback={null}>
          <AppSidebar />
        </Suspense>
      </div>

      {/* Main application area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Suspense fallback={null}>
          <AppMobileNav />
        </Suspense>

        <main className="min-w-0 flex-1">
          <div className="mx-auto w-full max-w-[1440px] p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}