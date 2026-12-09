
import Link from "next/link";
import { Plus } from "lucide-react";

type AppHeaderProps = {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
};

export function AppHeader({
  title,
  description,
  actionLabel,
  actionHref,
}: AppHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          {title}
        </h1>

        <p className="text-sm text-muted-foreground">
          {description}
        </p>
      </div>

      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="size-4" />
          {actionLabel}
        </Link>
      )}
    </header>
  );
}
